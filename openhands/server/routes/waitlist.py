from fastapi import APIRouter, Request, status, HTTPException
from fastapi.responses import JSONResponse
from typing import Dict

from openhands.core.logger import openhands_logger as logger
from openhands.server.data_models.waitlist import WaitlistDataModel, WaitlistResponse
from openhands.storage.waitlist_store import get_waitlist_store

app = APIRouter(prefix='/api')

@app.post('/waitlist', response_model=WaitlistResponse)
async def submit_waitlist_email(waitlist_data: WaitlistDataModel) -> JSONResponse:
    """Submit email to waitlist.

    Args:
        waitlist_data (WaitlistDataModel): The waitlist data containing email and optional metadata.

    Returns:
        JSONResponse: Success/failure response with waitlist data.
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

        # Get complete status using the new method
        status_data = await waitlist_store.get_email_status(email)

        if status_data:
            # Email found in waitlist
            is_approved = status_data.get('approved', False) or status_data.get('approval_status') == 'approved'
            
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    'email': email,
                    'status': 'approved' if is_approved else 'pending',
                    'can_sign_in': is_approved,
                    'message': 'Email is approved. You can sign in.' if is_approved else 'Your request is pending approval.'
                }
            )
        else:
            # Email not found in waitlist
            return JSONResponse(
                status_code=status.HTTP_404_NOT_FOUND,
                content={
                    'error': 'Email not found in waitlist',
                    'email': email,
                    'can_sign_in': False,
                    'message': 'Please request access first.'
                }
            )

    except Exception as e:
        logger.error(f'Error checking waitlist status for {email}: {e}')

        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'error': 'Failed to check waitlist status',
                'can_sign_in': False
            }
        )

@app.post('/waitlist/check-approval')
async def check_approval_before_auth(request_body: Dict) -> JSONResponse:
    """Check if email is approved BEFORE allowing authentication.
    
    This endpoint should be called BEFORE showing OAuth buttons to users.
    Only approved emails should be allowed to authenticate.
    
    Args:
        request_body (Dict): JSON body containing 'email' field
        
    Returns:
        JSONResponse: Approval status and whether authentication is allowed
    """
    try:
        email = request_body.get('email')
        if not email:
            return JSONResponse(
                status_code=status.HTTP_400_BAD_REQUEST,
                content={
                    'error': 'Email is required',
                    'can_authenticate': False
                }
            )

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
        
        # Check if email exists in waitlist
        exists = await waitlist_store.check_email_exists(email)
        
        if exists:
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
        logger.error(f'Error checking approval: {e}')
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                'approved': False,
                'message': 'Error checking approval status',
                'can_authenticate': False
            }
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

# Remove the auto-add endpoint - it shouldn't be used
@app.post('/waitlist/auto-add', deprecated=True)
async def auto_add_to_waitlist(waitlist_data: WaitlistDataModel, request: Request) -> JSONResponse:
    """DEPRECATED: Users must be approved before authentication."""
    return JSONResponse(
        status_code=status.HTTP_410_GONE,
        content={
            'error': 'This endpoint is deprecated',
            'message': 'Users must join waitlist and be approved before authentication'
        }
    )