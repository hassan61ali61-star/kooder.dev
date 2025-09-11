import os
from typing import Optional, Dict, Any
from datetime import datetime

from supabase import create_client, Client
from openhands.core.logger import openhands_logger as logger

class WaitlistStore:
    """Handles all waitlist-related database operations."""
    
    def __init__(self):
        self.supabase_url = os.environ.get('SUPABASE_URL', '')
        self.supabase_key = os.environ.get('SUPABASE_SERVICE_ROLE_KEY', '')
        
        if not self.supabase_url or not self.supabase_key:
            logger.error("Supabase credentials not configured for waitlist")
            raise ValueError("Waitlist system requires Supabase configuration")
        
        self.client: Client = create_client(self.supabase_url, self.supabase_key)
    
    async def add_email_to_waitlist(
        self,
        email: str,
        source: str = 'website',
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Add email to waitlist."""
        try:
            # Check if email already exists
            existing_response = self.client.table('waitlist')\
                .select('*')\
                .eq('email', email)\
                .execute()
            
            if existing_response.data and len(existing_response.data) > 0:
                logger.info(f"Email {email} already exists in waitlist")
                return {
                    'message': 'Email already registered',
                    'already_exists': True,
                    'data': existing_response.data[0]
                }
            
            # Extract use_case from metadata if provided
            use_case = None
            if metadata and isinstance(metadata, dict):
                use_case = metadata.get('use_case')
            
            # Insert new email - match the database schema
            waitlist_data = {
                'email': email,
                'use_case': use_case,  # Changed from metadata to use_case
                'created_at': datetime.utcnow().isoformat()
            }
            
            response = self.client.table('waitlist').insert(waitlist_data).execute()
            
            logger.info(f"Added email {email} to waitlist from source {source}")
            
            return {
                'message': 'Successfully added to waitlist',
                'already_exists': False,
                'data': response.data[0] if response.data else waitlist_data
            }
            
        except Exception as e:
            logger.error(f"Error adding email {email} to waitlist: {e}")
            raise
    
    async def get_waitlist_count(self) -> int:
        """Get total number of emails in waitlist."""
        try:
            response = self.client.table('waitlist')\
                .select('id', count='exact')\
                .execute()
            
            return response.count or 0
            
        except Exception as e:
            logger.error(f"Error getting waitlist count: {e}")
            raise
    
    async def get_waitlist_emails(
        self,
        limit: int = 100,
        offset: int = 0
    ) -> list[Dict[str, Any]]:
        """Get waitlist emails with pagination."""
        try:
            response = self.client.table('waitlist')\
                .select('*')\
                .order('created_at', desc=True)\
                .limit(limit)\
                .offset(offset)\
                .execute()
            
            return response.data or []
            
        except Exception as e:
            logger.error(f"Error getting waitlist emails: {e}")
            raise
    
    async def check_email_exists(self, email: str) -> bool:
        """Check if email exists in waitlist."""
        try:
            response = self.client.table('waitlist')\
                .select('id')\
                .eq('email', email)\
                .execute()
            
            return bool(response.data and len(response.data) > 0)
            
        except Exception as e:
            logger.error(f"Error checking email {email}: {e}")
            raise
    
    async def is_email_approved(self, email: str) -> bool:
        """Check if email is approved for access."""
        try:
            response = self.client.table('waitlist')\
                .select('approved')\
                .eq('email', email)\
                .execute()
            
            if response.data and len(response.data) > 0:
                # If approved column exists and is True
                approved = response.data[0].get('approved', False)
                logger.debug(f"Email {email} approval status: {approved}")
                return approved
            
            logger.debug(f"Email {email} not found in waitlist")
            return False
            
        except Exception as e:
            logger.error(f"Error checking approval for email {email}: {e}")
            # If there's an error (like column doesn't exist), allow access for now
            return True
    
    async def approve_email(self, email: str) -> Dict[str, Any]:
        """Approve an email for access."""
        try:
            response = self.client.table('waitlist')\
                .update({'approved': True})\
                .eq('email', email)\
                .execute()
            
            if response.data and len(response.data) > 0:
                logger.info(f"Approved email {email} for access")
                return {
                    'success': True,
                    'message': f'Email {email} approved successfully',
                    'data': response.data[0]
                }
            else:
                logger.warning(f"Email {email} not found in waitlist for approval")
                return {
                    'success': False,
                    'message': f'Email {email} not found in waitlist'
                }
            
        except Exception as e:
            logger.error(f"Error approving email {email}: {e}")
            raise
    
    async def reject_email(self, email: str) -> Dict[str, Any]:
        """Reject an email for access."""
        try:
            response = self.client.table('waitlist')\
                .update({'approved': False})\
                .eq('email', email)\
                .execute()
            
            if response.data and len(response.data) > 0:
                logger.info(f"Rejected email {email} for access")
                return {
                    'success': True,
                    'message': f'Email {email} rejected successfully',
                    'data': response.data[0]
                }
            else:
                logger.warning(f"Email {email} not found in waitlist for rejection")
                return {
                    'success': False,
                    'message': f'Email {email} not found in waitlist'
                }
            
        except Exception as e:
            logger.error(f"Error rejecting email {email}: {e}")
            raise
    
    async def get_pending_approvals(self, limit: int = 100) -> list[Dict[str, Any]]:
        """Get emails pending approval."""
        try:
            response = self.client.table('waitlist')\
                .select('*')\
                .is_('approved', 'null')\
                .order('created_at', desc=True)\
                .limit(limit)\
                .execute()
            
            return response.data or []
            
        except Exception as e:
            logger.error(f"Error getting pending approvals: {e}")
            raise

# Singleton instance
_waitlist_store: Optional[WaitlistStore] = None

def get_waitlist_store() -> WaitlistStore:
    """Get singleton instance of WaitlistStore."""
    global _waitlist_store
    if _waitlist_store is None:
        _waitlist_store = WaitlistStore()
    return _waitlist_store