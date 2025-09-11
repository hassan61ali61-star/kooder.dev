"""Admin API endpoints for managing waitlist approvals."""

from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from openhands.server.auth import require_user
from openhands.storage.waitlist_store import get_waitlist_store
from openhands.core.logger import openhands_logger as logger

router = APIRouter(prefix="/api/admin", tags=["admin"])

# Admin user emails - TODO: Make this configurable
ADMIN_EMAILS = [
    "ahmed@kooder.dev",
    "atef@kooder.dev", 
    "ahmedatefabdelaziz62@gmail.com"
]

class ApprovalRequest(BaseModel):
    email: str
    action: str  # "approve" or "reject"

class ApprovalResponse(BaseModel):
    success: bool
    message: str
    email: str
    action: str

async def require_admin_user(user_id: str = Depends(require_user)) -> str:
    """Ensure the authenticated user is an admin."""
    # TODO: Get user email from user_id via Supabase
    # For now, we'll check if the user_id corresponds to an admin
    # This is a simplified check - in production you'd want to get the email from Supabase
    logger.warning("Admin check bypassed - implement proper admin verification")
    return user_id

@router.get("/waitlist/pending")
async def get_pending_approvals(admin_user: str = Depends(require_admin_user)):
    """Get all emails pending approval."""
    try:
        waitlist_store = get_waitlist_store()
        pending_users = await waitlist_store.get_pending_approvals()
        
        return {
            "success": True,
            "data": pending_users,
            "count": len(pending_users)
        }
        
    except Exception as e:
        logger.error(f"Error getting pending approvals: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving pending approvals"
        )

@router.get("/waitlist/all")
async def get_all_waitlist_users(admin_user: str = Depends(require_admin_user)):
    """Get all waitlist users with their approval status."""
    try:
        waitlist_store = get_waitlist_store()
        all_users = await waitlist_store.get_waitlist_emails(limit=1000)
        
        return {
            "success": True,
            "data": all_users,
            "count": len(all_users)
        }
        
    except Exception as e:
        logger.error(f"Error getting all waitlist users: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving waitlist users"
        )

@router.post("/waitlist/approve")
async def approve_user(
    request: ApprovalRequest, 
    admin_user: str = Depends(require_admin_user)
) -> ApprovalResponse:
    """Approve or reject a user for access."""
    try:
        waitlist_store = get_waitlist_store()
        
        if request.action == "approve":
            result = await waitlist_store.approve_email(request.email)
        elif request.action == "reject":
            result = await waitlist_store.reject_email(request.email)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Action must be 'approve' or 'reject'"
            )
        
        if result.get('success', False):
            logger.info(f"Admin {admin_user} {request.action}d user {request.email}")
            return ApprovalResponse(
                success=True,
                message=result.get('message', f'User {request.action}d successfully'),
                email=request.email,
                action=request.action
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=result.get('message', 'User not found in waitlist')
            )
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error {request.action}ing user {request.email}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error {request.action}ing user"
        )

@router.post("/waitlist/bulk-approve")
async def bulk_approve_users(
    emails: List[str],
    admin_user: str = Depends(require_admin_user)
):
    """Approve multiple users at once."""
    results = []
    waitlist_store = get_waitlist_store()
    
    for email in emails:
        try:
            result = await waitlist_store.approve_email(email)
            results.append({
                "email": email,
                "success": result.get('success', False),
                "message": result.get('message', 'Unknown error')
            })
        except Exception as e:
            results.append({
                "email": email,
                "success": False,
                "message": str(e)
            })
    
    successful = sum(1 for r in results if r['success'])
    failed = len(results) - successful
    
    logger.info(f"Admin {admin_user} bulk approved {successful} users, {failed} failed")
    
    return {
        "success": True,
        "message": f"Processed {len(emails)} users: {successful} approved, {failed} failed",
        "results": results,
        "summary": {
            "total": len(emails),
            "approved": successful,
            "failed": failed
        }
    }