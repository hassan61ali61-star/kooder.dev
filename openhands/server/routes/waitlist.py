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
        
        result = await waitlist_store.add_email_to_waitlist(
            email=waitlist_data.email,
            source=waitlist_data.source or 'website',
            metadata=waitlist_data.metadata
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