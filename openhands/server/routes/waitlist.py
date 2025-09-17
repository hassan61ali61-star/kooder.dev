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
    sh
    curl -X POST "http://localhost:3000/api/waitlist" \
         -H "Content-Type: application/json" \
         -d '{"email": "test@example.com", "source": "website"}'
    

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

@app.post('/waitlist/check-approval')
async def check_approval_before_auth(email: str) -> JSONResponse:
    """Check if email is approved BEFORE allowing authentication.
    
    This endpoint should be called BEFORE showing OAuth buttons to users.
    Only approved emails should be allowed to authenticate.
    
    Args:
        email (str): Email to check
        
    Returns:
        JSONResponse: {
            "approved": bool,
            "message": str,
            "can_authenticate": bool
        }
    """
    try:
        waitlist_store = get_waitlist_store()
        
        # Check if email is approved
        is_approved = await waitlist_store.is_email_approved(email)
        
        if is_approved:
            logger.info(f"Email {email} is approved for authentication")
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'approved': True,
                    'message': 'Email is approved. You can sign in.',
                    'can_authenticate': True
                }
            )
        
        # Check if email is in waitlist but pending
        from openhands.storage.database import get_database
        db = await get_database()
        
        async with db.get_connection() as conn:
            result = await conn.fetchrow(
                "SELECT email, approval_status FROM waitlist WHERE email = $1",
                email
            )
            
            if result:
                # Email is in waitlist but not approved
                logger.info(f"Email {email} is in waitlist but not approved")
                return JSONResponse(
                    status_code=status.HTTP_403_FORBIDDEN,
                    content={
                        'approved': False,
                        'message': 'Your request is pending approval. Please wait for admin approval.',
                        'can_authenticate': False,
                        'status': 'pending'
                    }
                )
            else:
                # Email not in waitlist at all
                logger.info(f"Email {email} not found in waitlist")
                return JSONResponse(
                    status_code=status.HTTP_404_NOT_FOUND,
                    content={
                        'approved': False,
                        'message': 'Please join the waitlist first.',
                        'can_authenticate': False,
                        'status': 'not_found'
                    }
                )
                
    except Exception as e:
        logger.error(f'Error checking approval for {email}: {e}')
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'approved': False,
                'message': 'Error checking approval status',
                'can_authenticate': False
            }
        )

@app.post('/waitlist/auto-add')
async def auto_add_to_waitlist(waitlist_data: WaitlistDataModel, request: Request) -> JSONResponse:
    """This endpoint should be REMOVED or modified.
    
    We should NOT auto-add users to waitlist after they authenticate.
    They should be in the waitlist and approved BEFORE authentication.
    """
    # Return error - this endpoint shouldn't be used anymore
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            'error': 'Auto-add is deprecated. Users must be approved before authentication.',
            'message': 'Please join waitlist and get approved before signing in.'
        }
    )

@app.get('/waitlist/status')
async def get_waitlist_status(email: str) -> JSONResponse:
    """Get waitlist status for a specific email (public endpoint).

    Args:
        email (str): The email address to check.

    Returns:
        JSONResponse: Response containing the waitlist status.
    """
    try:
        waitlist_store = get_waitlist_store()

        # Check if user is approved
        is_approved = await waitlist_store.is_email_approved(email)

        if is_approved:
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={'email': email, 'status': 'approved', 'can_sign_in': True}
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
                    content={
                        'email': email, 
                        'status': result['approval_status'] or 'pending',
                        'can_sign_in': False
                    }
                )
            else:
                # User not found in waitlist
                return JSONResponse(
                    status_code=status.HTTP_404_NOT_FOUND,
                    content={
                        'error': 'Email not found in waitlist', 
                        'email': email,
                        'can_sign_in': False
                    }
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