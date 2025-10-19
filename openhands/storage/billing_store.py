# /* FILE STATUS: NEW
#  * Path: openhands/storage/billing_store.py
#  * Action: CREATE
#  */

import os
from decimal import Decimal
from typing import Optional, Dict, Any
from datetime import datetime

from supabase import create_client, Client
from openhands.core.logger import openhands_logger as logger

class BillingStore:
    """Handles all billing-related database operations."""
    
    def __init__(self):
        self.supabase_url = os.environ.get('SUPABASE_URL', '')
        self.supabase_key = os.environ.get('SUPABASE_SERVICE_ROLE_KEY', '')
        
        if not self.supabase_url or not self.supabase_key:
            logger.error("Supabase credentials not configured for billing")
            raise ValueError("Billing system requires Supabase configuration")
        
        self.client: Client = create_client(self.supabase_url, self.supabase_key)
    
    async def get_user_balance(self, user_id: str) -> Decimal:
        """Get user's current credit balance."""
        try:
            response = self.client.table('user_credits').select('balance').eq('user_id', user_id).execute()
            
            if response.data and len(response.data) > 0:
                return Decimal(str(response.data[0]['balance']))
            
            # User doesn't exist in billing system yet
            return Decimal("0.00")
            
        except Exception as e:
            logger.error(f"Error getting balance for user {user_id}: {e}")
            raise
    
    async def add_credits(
        self,
        user_id: str,
        amount: Decimal,
        transaction_type: str,
        description: Optional[str] = None,
        stripe_payment_intent_id: Optional[str] = None,
        stripe_session_id: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> None:
        """Add credits to user account with transaction logging."""
        try:
            # Call the stored procedure
            self.client.rpc('add_user_credits', {
                'p_user_id': user_id,
                'p_amount': str(amount),
                'p_transaction_type': transaction_type,
                'p_description': description,
                'p_stripe_payment_intent_id': stripe_payment_intent_id,
                'p_stripe_session_id': stripe_session_id,
                'p_metadata': metadata
            }).execute()
            
            logger.info(f"Added {amount} credits to user {user_id} (type: {transaction_type})")
            
        except Exception as e:
            logger.error(f"Error adding credits for user {user_id}: {e}")
            raise
    
    async def deduct_credits(
        self,
        user_id: str,
        amount: Decimal,
        description: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> bool:
        """Deduct credits from user account. Returns True if successful, False if insufficient balance."""
        try:
            result = self.client.rpc('deduct_user_credits', {
                'p_user_id': user_id,
                'p_amount': str(amount),
                'p_description': description,
                'p_metadata': metadata
            }).execute()
            
            # The function returns a boolean
            return result.data if result.data is not None else False
            
        except Exception as e:
            logger.error(f"Error deducting credits for user {user_id}: {e}")
            raise
    
    async def has_claimed_initial_credit(self, user_id: str) -> bool:
        """Check if user has already claimed their initial credit."""
        try:
            response = self.client.table('user_credits')\
                .select('initial_credit_claimed')\
                .eq('user_id', user_id)\
                .execute()
            
            if response.data and len(response.data) > 0:
                return response.data[0]['initial_credit_claimed']
            
            return False
            
        except Exception as e:
            logger.error(f"Error checking initial credit claim for user {user_id}: {e}")
            raise
    
    async def mark_initial_credit_claimed(self, user_id: str) -> None:
        """Mark that user has claimed their initial credit."""
        try:
            # Update or insert
            self.client.table('user_credits').upsert({
                'user_id': user_id,
                'initial_credit_claimed': True
            }, on_conflict='user_id').execute()
            
        except Exception as e:
            logger.error(f"Error marking initial credit claimed for user {user_id}: {e}")
            raise
    
    async def get_or_create_stripe_customer_id(self, user_id: str) -> Optional[str]:
        """Get stored Stripe customer ID for user."""
        try:
            response = self.client.table('user_credits')\
                .select('stripe_customer_id')\
                .eq('user_id', user_id)\
                .execute()
            
            if response.data and len(response.data) > 0:
                return response.data[0]['stripe_customer_id']
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting Stripe customer ID for user {user_id}: {e}")
            raise
    
    async def update_stripe_customer_id(self, user_id: str, stripe_customer_id: str) -> None:
        """Update Stripe customer ID for user."""
        try:
            self.client.table('user_credits').upsert({
                'user_id': user_id,
                'stripe_customer_id': stripe_customer_id
            }, on_conflict='user_id').execute()
            
        except Exception as e:
            logger.error(f"Error updating Stripe customer ID for user {user_id}: {e}")
            raise
    
    async def get_credit_transactions(
        self,
        user_id: str,
        limit: int = 50,
        offset: int = 0
    ) -> list[Dict[str, Any]]:
        """Get credit transaction history for user."""
        try:
            response = self.client.table('credit_transactions')\
                .select('*')\
                .eq('user_id', user_id)\
                .order('created_at', desc=True)\
                .limit(limit)\
                .offset(offset)\
                .execute()
            
            return response.data or []
            
        except Exception as e:
            logger.error(f"Error getting transactions for user {user_id}: {e}")
            raise
    
    # ========================================
    # ONBOARDING METHODS
    # ========================================
    
    async def has_completed_onboarding(self, user_id: str) -> bool:
        """Check if user has completed onboarding flow."""
        try:
            response = self.client.table('user_credits')\
                .select('onboarding_completed')\
                .eq('user_id', user_id)\
                .execute()
            
            if response.data and len(response.data) > 0:
                return response.data[0].get('onboarding_completed', False)
            
            # User doesn't exist in user_credits yet, onboarding not complete
            return False
            
        except Exception as e:
            logger.error(f"Error checking onboarding status for user {user_id}: {e}")
            raise
    
    async def mark_onboarding_completed(self, user_id: str, payment_method: str) -> None:
        """Mark user's onboarding as completed with selected payment method.
        
        Args:
            user_id: User ID
            payment_method: Either 'credits' or 'api-key'
        """
        try:
            if payment_method not in ['credits', 'api-key']:
                raise ValueError(f"Invalid payment method: {payment_method}. Must be 'credits' or 'api-key'")
            
            # Idempotency check: Check if onboarding already completed
            response = self.client.table('user_credits')\
                .select('onboarding_completed, payment_method')\
                .eq('user_id', user_id)\
                .execute()
            
            if response.data and len(response.data) > 0:
                existing_completed = response.data[0].get('onboarding_completed', False)
                existing_method = response.data[0].get('payment_method')
                
                if existing_completed:
                    # Already completed - check if payment method matches
                    if existing_method != payment_method:
                        raise ValueError(
                            f"Onboarding already completed with different payment method: "
                            f"{existing_method} (attempted: {payment_method})"
                        )
                    # Same method - idempotent, just log and return early
                    logger.info(f"Onboarding already completed for user {user_id} with method: {payment_method} (idempotent)")
                    return
            
            # Update or insert user_credits record
            self.client.table('user_credits').upsert({
                'user_id': user_id,
                'onboarding_completed': True,
                'payment_method': payment_method
            }, on_conflict='user_id').execute()
            
            logger.info(f"Marked onboarding complete for user {user_id} with payment method: {payment_method}")
            
        except Exception as e:
            logger.error(f"Error marking onboarding complete for user {user_id}: {e}")
            raise
    
    async def get_payment_method(self, user_id: str) -> Optional[str]:
        """Get user's selected payment method.
        
        Returns:
            Payment method string ('credits' or 'api-key') or None if not set
        """
        try:
            response = self.client.table('user_credits')\
                .select('payment_method')\
                .eq('user_id', user_id)\
                .execute()
            
            if response.data and len(response.data) > 0:
                return response.data[0].get('payment_method')
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting payment method for user {user_id}: {e}")
            raise

# Singleton instance
_billing_store: Optional[BillingStore] = None

def get_billing_store() -> BillingStore:
    """Get singleton instance of BillingStore."""
    global _billing_store
    if _billing_store is None:
        _billing_store = BillingStore()
    return _billing_store