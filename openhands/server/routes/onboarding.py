# /* FILE STATUS: NEW
#  * Path: openhands/server/routes/onboarding.py
#  * Action: CREATE
#  */

import os
from decimal import Decimal
from typing import Optional

import stripe
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user
from openhands.server.shared import server_config
from openhands.storage.billing_store import get_billing_store

# Initialize Stripe
stripe.api_key = os.environ.get('STRIPE_SECRET_KEY', '')

# Onboarding router
app = APIRouter(prefix='/api/onboarding')

# Constants for onboarding flow
ONBOARDING_CREDIT_AMOUNT = 10  # $10 initial purchase during onboarding
STRIPE_ONBOARDING_SUCCESS_URL = 'https://kooder.dev/?onboarding=success'
STRIPE_ONBOARDING_CANCEL_URL = 'https://kooder.dev/onboarding?checkout=cancel'

# Pydantic models
class OnboardingStatusResponse(BaseModel):
    onboarding_completed: bool
    payment_method: Optional[str] = None


class CompleteOnboardingRequest(BaseModel):
    payment_method: str = Field(..., pattern='^(credits|api-key)$')


class OnboardingCheckoutResponse(BaseModel):
    redirect_url: str


# Helper functions
async def get_or_create_stripe_customer(user_id: str, email: Optional[str] = None) -> str:
    """Get existing Stripe customer or create a new one.
    
    This is a simplified version from billing.py for onboarding flow.
    """
    try:
        billing_store = get_billing_store()
        
        # Check if we have a stored customer ID
        stored_customer_id = await billing_store.get_or_create_stripe_customer_id(user_id)
        if stored_customer_id:
            # Verify the customer still exists in Stripe
            try:
                customer = stripe.Customer.retrieve(stored_customer_id)
                if not customer.get('deleted'):
                    return stored_customer_id
            except stripe.error.StripeError:
                pass
        
        # Search for existing customer by metadata
        customers = stripe.Customer.search(
            query=f'metadata["user_id"]:"{user_id}"',
            limit=1
        )
        
        if customers.data:
            customer_id = customers.data[0].id
            await billing_store.update_stripe_customer_id(user_id, customer_id)
            return customer_id
        
        # Create new customer
        customer_data = {'metadata': {'user_id': user_id}}
        if email:
            customer_data['email'] = email
            
        customer = stripe.Customer.create(**customer_data)
        await billing_store.update_stripe_customer_id(user_id, customer.id)
        
        logger.info(f"Created new Stripe customer {customer.id} for user {user_id} (onboarding)")
        return customer.id
        
    except stripe.error.StripeError as e:
        logger.error(f"Stripe error creating/finding customer: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Payment system error"
        )


# Endpoints
@app.get('/status', response_model=OnboardingStatusResponse)
async def get_onboarding_status(
    user_id: str = Depends(require_user)
) -> OnboardingStatusResponse:
    """Get user's onboarding completion status."""
    try:
        billing_store = get_billing_store()
        
        onboarding_completed = await billing_store.has_completed_onboarding(user_id)
        payment_method = await billing_store.get_payment_method(user_id)
        
        return OnboardingStatusResponse(
            onboarding_completed=onboarding_completed,
            payment_method=payment_method
        )
        
    except Exception as e:
        logger.error(f"Error getting onboarding status for user {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve onboarding status"
        )


@app.post('/complete')
async def complete_onboarding(
    request: CompleteOnboardingRequest,
    user_id: str = Depends(require_user)
):
    """Mark onboarding as complete with selected payment method.
    
    This endpoint is typically called after successful Stripe checkout (for credits)
    or when user selects API key option.
    """
    try:
        billing_store = get_billing_store()
        
        await billing_store.mark_onboarding_completed(user_id, request.payment_method)
        
        logger.info(f"Completed onboarding for user {user_id} with method: {request.payment_method}")
        
        return {
            "status": "success",
            "message": "Onboarding completed successfully"
        }
        
    except Exception as e:
        logger.error(f"Error completing onboarding for user {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to complete onboarding"
        )


@app.post('/select-credits', response_model=OnboardingCheckoutResponse)
async def select_credits_payment(
    user_id: str = Depends(require_user)
) -> OnboardingCheckoutResponse:
    """Create Stripe checkout session for onboarding credit purchase ($10)."""
    if not stripe.api_key:
        logger.error("Stripe API key not configured")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Payment system not configured"
        )
    
    if not server_config.enable_billing:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Billing is not enabled"
        )
    
    try:
        # Check if user has already completed onboarding
        billing_store = get_billing_store()
        if await billing_store.has_completed_onboarding(user_id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Onboarding already completed"
            )
        
        # Get or create Stripe customer
        customer_id = await get_or_create_stripe_customer(user_id)
        
        # Create checkout session with onboarding metadata
        session = stripe.checkout.Session.create(
            customer=customer_id,
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': 'usd',
                    'product_data': {
                        'name': 'OpenHands Credits',
                        'description': f'Initial ${ONBOARDING_CREDIT_AMOUNT} credit purchase',
                    },
                    'unit_amount': int(ONBOARDING_CREDIT_AMOUNT * 100),  # Convert to cents
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url=STRIPE_ONBOARDING_SUCCESS_URL,
            cancel_url=STRIPE_ONBOARDING_CANCEL_URL,
            metadata={
                'user_id': user_id,
                'credit_amount': str(ONBOARDING_CREDIT_AMOUNT),
                'type': 'credit_purchase',
                'is_onboarding': 'true'  # Flag for onboarding flow
            }
        )
        
        logger.info(f"Created onboarding checkout session {session.id} for user {user_id}")
        return OnboardingCheckoutResponse(redirect_url=session.url)
        
    except stripe.error.StripeError as e:
        logger.error(f"Stripe error creating onboarding checkout session: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create payment session"
        )
    except Exception as e:
        logger.error(f"Unexpected error creating onboarding checkout session: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred processing your request"
        )


@app.post('/select-api-key')
async def select_api_key_payment(
    user_id: str = Depends(require_user)
):
    """Select API key payment method and mark onboarding complete.
    
    Returns redirect URL to settings page for API key configuration.
    """
    if not server_config.enable_billing:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Billing is not enabled"
        )
    
    try:
        billing_store = get_billing_store()
        
        # Mark onboarding as complete with API key method
        await billing_store.mark_onboarding_completed(user_id, 'api-key')
        
        logger.info(f"User {user_id} selected API key payment method during onboarding")
        
        return {
            "status": "success",
            "redirect_url": "/settings/agent-config",
            "message": "Please configure your API keys to continue"
        }
        
    except Exception as e:
        logger.error(f"Error selecting API key payment for user {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process API key selection"
        )
