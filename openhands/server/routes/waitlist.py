from fastapi import APIRouter, Request, status, HTTPException
from fastapi.responses import JSONResponse

from openhands.core.logger import openhands_logger as logger
from openhands.server.data_models.waitlist import WaitlistDataModel, WaitlistResponse
from openhands.storage.waitlist_store import get_waitlist_store
from openhands.utils.async_utils import call_sync_from_async

app = APIRouter(prefix='/api')

@app.post('/waitlist', response_model=WaitlistResponse)
async def submit_waitlist_email(waitlist_data: WaitlistDataModel) -> JSONResponse:
    """Submit email to waitlist.

    This function stores the provided email in the waitlist database.

    To submit email to waitlist:
    ```sh
    curl -X POST "http://localhost:3000/api/waitlist" \
         -H "Content-Type: application/json" \
         -d '{"email": "test@example.com", "source": "website"}'
    ```

    Args:
        waitlist_data (WaitlistDataModel): The waitlist data containing email and optional metadata.

    Returns:
        JSONResponse: Success/failure response with waitlist data.

    Raises:
        HTTPException: If there's an error submitting the email.
    """
    try:
        waitlist_store = get_waitlist_store()
        
        # Prepare metadata with use_case if provided
        metadata = waitlist_data.metadata or {}
        if waitlist_data.use_case:
            metadata['use_case'] = waitlist_data.use_case
        
        result = await waitlist_store.add_email_to_waitlist(
            email=waitlist_data.email,
            source=waitlist_data.source or 'website',
            metadata=metadata if metadata else None
        )
        
        logger.info(f"Waitlist submission result: {result}")
        
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content=result
        )
        
    except Exception as e:
        logger.error(f'Error submitting email to waitlist: {e}')
        
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'message': 'Failed to submit email to waitlist',
                'already_exists': False,
                'data': None
            }
        )

@app.post('/waitlist/auto-add')
async def auto_add_to_waitlist(waitlist_data: WaitlistDataModel, request: Request) -> JSONResponse:
    """Auto-add authenticated users to waitlist if they're not already there.
    
    This endpoint is called during the authentication flow to ensure all new users
    are added to the waitlist with 'pending' status by default.

    Args:
        waitlist_data (WaitlistDataModel): The waitlist data containing email and use_case.
        request (Request): The FastAPI request object containing auth info.

    Returns:
        JSONResponse: Response indicating if user was added or already exists.
    """
    try:
        # Get user info from request state (set by auth middleware)
        user_id = getattr(request.state, 'user_id', None)
        if not user_id:
            logger.warning("Auto-add to waitlist called without authenticated user")
            return JSONResponse(
                status_code=status.HTTP_401_UNAUTHORIZED,
                content={'error': 'Authentication required'}
            )
        
        waitlist_store = get_waitlist_store()
        
        # Check if user is already in waitlist
        is_approved = await waitlist_store.is_email_approved(waitlist_data.email)
        
        # If user is already approved, no need to add again
        if is_approved:
            logger.info(f"User {waitlist_data.email} is already approved - no waitlist action needed")
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'message': 'User already approved',
                    'added': False,
                    'status': 'approved'
                }
            )
        
        # Try to add to waitlist (this will handle duplicates correctly)
        result = await waitlist_store.add_email_to_waitlist(
            email=waitlist_data.email,
            source='auth_callback',
            metadata={
                'use_case': waitlist_data.use_case or 'New user signup',
                'user_id': user_id
            }
        )
        
        if result.get('already_exists'):
            logger.info(f"User {waitlist_data.email} already in waitlist with pending status")
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'message': 'User already in waitlist',
                    'added': False,
                    'status': 'pending'
                }
            )
        else:
            logger.info(f"Auto-added {waitlist_data.email} to waitlist")
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'message': 'User added to waitlist',
                    'added': True,
                    'status': 'pending'
                }
            )
        
    except Exception as e:
        logger.error(f'Error auto-adding email to waitlist: {e}')
        
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'message': 'Failed to auto-add email to waitlist',
                'added': False,
                'error': str(e)
            }
        )

@app.get('/waitlist/status')
async def get_waitlist_status(email: str, request: Request) -> JSONResponse:
    """Get waitlist status for a specific email.

    Args:
        email (str): The email address to check.
        request (Request): The FastAPI request object containing auth info.

    Returns:
        JSONResponse: Response containing the waitlist status ('pending', 'approved') or 404 if not found.
    """
    try:
        # Require authentication
        user_id = getattr(request.state, 'user_id', None)
        if not user_id:
            return JSONResponse(
                status_code=status.HTTP_401_UNAUTHORIZED,
                content={'error': 'Authentication required'}
            )
        
        waitlist_store = get_waitlist_store()
        
        # Check if user is approved
        is_approved = await waitlist_store.is_email_approved(email)
        
        if is_approved:
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={'email': email, 'status': 'approved'}
            )
        
        # Check if user exists in waitlist (pending)
        from openhands.storage.database import get_database
        db = await get_database()
        
        async with db.get_connection() as conn:
            result = await conn.fetchrow(
                "SELECT email, approval_status FROM waitlist WHERE email = $1", 
                email
            )
            
            if result:
                return JSONResponse(
                    status_code=status.HTTP_200_OK,
                    content={'email': email, 'status': result['approval_status'] or 'pending'}
                )
            else:
                # User not found in waitlist
                return JSONResponse(
                    status_code=status.HTTP_404_NOT_FOUND,
                    content={'error': 'Email not found in waitlist', 'email': email}
                )
        
    except Exception as e:
        logger.error(f'Error checking waitlist status for {email}: {e}')
        
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'error': 'Failed to check waitlist status'}
        )

@app.get('/waitlist/count')
async def get_waitlist_count() -> JSONResponse:
    """Get total number of emails in waitlist.

    Returns:
        JSONResponse: Response containing the count of waitlist emails.
    """
    try:
        waitlist_store = get_waitlist_store()
        count = await waitlist_store.get_waitlist_count()
        
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={'count': count}
        )
        
    except Exception as e:
        logger.error(f'Error getting waitlist count: {e}')
        
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'error': 'Failed to get waitlist count'}
        )
        
# openhands/server/routes/waitlist.py - Add this endpoint
@app.get('/waitlist/check-approval')
async def check_approval_status(email: str) -> JSONResponse:
    """Check if an email is approved before allowing signup."""
    try:
        waitlist_store = get_waitlist_store()
        
        # Check if email exists and is approved
        is_approved = await waitlist_store.is_email_approved(email)
        
        if is_approved:
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={'approved': True, 'message': 'Email is approved for signup'}
            )
        
        # Check if email is in waitlist but pending
        exists = await waitlist_store.check_email_exists(email)
        
        if exists:
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'approved': False, 
                    'in_waitlist': True,
                    'message': 'Email is pending approval'
                }
            )
        
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                'approved': False,
                'in_waitlist': False,
                'message': 'Please join the waitlist first'
            }
        )
        
    except Exception as e:
        logger.error(f'Error checking approval status: {e}')
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'error': 'Failed to check status'}
        )
        
@app.get('/waitlist/check-access')
async def check_access(email: str, request: Request) -> JSONResponse:
    """Check if user has access to the application.
    
    Returns:
        - has_access: True if user can access app
        - in_waitlist: True if user is in waitlist
        - approved: True if user is approved
    """
    try:
        # Require authentication
        user_id = getattr(request.state, 'user_id', None)
        if not user_id:
            return JSONResponse(
                status_code=status.HTTP_401_UNAUTHORIZED,
                content={'error': 'Authentication required'}
            )
        
        waitlist_store = get_waitlist_store()
        
        # Check if email exists in waitlist
        exists = await waitlist_store.check_email_exists(email)
        
        if not exists:
            # Not in waitlist - no access
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'has_access': False,
                    'in_waitlist': False,
                    'approved': False,
                    'message': 'Email not in waitlist'
                }
            )
        
        # Check if approved
        is_approved = await waitlist_store.is_email_approved(email)
        
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                'has_access': is_approved,
                'in_waitlist': True,
                'approved': is_approved,
                'message': 'Approved' if is_approved else 'Pending approval'
            }
        )
        
    except Exception as e:
        logger.error(f'Error checking access for {email}: {e}')
        
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={'error': 'Failed to check access'}
        )