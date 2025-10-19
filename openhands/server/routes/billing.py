# /* FILE STATUS: NEW
#  * Path: openhands/server/routes/billing.py
#  * Action: CREATE
#  */

import os
from decimal import Decimal
from typing import Dict, Optional

import stripe
from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field, field_validator

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user
from openhands.server.shared import config, server_config
from openhands.storage.billing_store import get_billing_store

# Initialize Stripe
stripe.api_key = os.environ.get('STRIPE_SECRET_KEY', '')

# Billing router
app = APIRouter(prefix='/api/billing')

# Constants
MINIMUM_AMOUNT = 5
MAXIMUM_AMOUNT = 25000

STRIPE_SUCCESS_URL= 'https://kooder.dev/settings/billing?checkout=success'
STRIPE_CANCEL_URL= 'https://kooder.dev/settings/billing?checkout=cancel'
STRIPE_SETUP_SUCCESS_URL= 'https://kooder.dev'
STRIPE_SETUP_CANCEL_URL= 'https://kooder.dev'

# Pydantic models
class CreateCheckoutSessionRequest(BaseModel):
    amount: float = Field(..., gt=0, le=MAXIMUM_AMOUNT)
    
    @field_validator('amount')
    @classmethod
    def validate_amount(cls, v):
        if v < MINIMUM_AMOUNT:
            raise ValueError(f'Amount must be at least ${MINIMUM_AMOUNT}')
        if v > MAXIMUM_AMOUNT:
            raise ValueError(f'Amount cannot exceed ${MAXIMUM_AMOUNT}')
        # Round to 2 decimal places
        return round(v, 2)


class CheckoutSessionResponse(BaseModel):
    redirect_url: str


class CustomerSetupSessionResponse(BaseModel):
    redirect_url: str


class CreditsResponse(BaseModel):
    credits: str


# Helper functions
async def get_or_create_stripe_customer(user_id: str, email: Optional[str] = None) -> str:
    """Get existing Stripe customer or create a new one."""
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
                # Customer doesn't exist in Stripe anymore
                pass
        
        # Search for existing customer by metadata
        customers = stripe.Customer.search(
            query=f'metadata["user_id"]:"{user_id}"',
            limit=1
        )
        
        if customers.data:
            customer_id = customers.data[0].id
            # Store the customer ID for future use
            await billing_store.update_stripe_customer_id(user_id, customer_id)
            return customer_id
        
        # Create new customer
        customer_data = {
            'metadata': {'user_id': user_id}
        }
        if email:
            customer_data['email'] = email
            
        customer = stripe.Customer.create(**customer_data)
        
        # Store the customer ID
        await billing_store.update_stripe_customer_id(user_id, customer.id)
        
        logger.info(f"Created new Stripe customer {customer.id} for user {user_id}")
        return customer.id
        
    except stripe.error.StripeError as e:
        logger.error(f"Stripe error creating/finding customer: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Payment system error"
        )


async def get_user_balance(user_id: str) -> Decimal:
    """Get user's credit balance from database."""
    billing_store = get_billing_store()
    return await billing_store.get_user_balance(user_id)


async def add_credits_to_user(user_id: str, amount: Decimal) -> None:
    """Add credits to user's balance in database."""
    # This function is now just a placeholder as we'll use billing_store directly
    # in the webhook handler
    pass


# Endpoints
@app.post('/create-checkout-session', response_model=CheckoutSessionResponse)
async def create_checkout_session(
    request: CreateCheckoutSessionRequest,
    user_id: str = Depends(require_user),
    is_onboarding: bool = False
) -> CheckoutSessionResponse:
    """Create a Stripe checkout session for adding credits.
    
    Args:
        request: Checkout session details including amount
        user_id: Authenticated user ID
        is_onboarding: Whether this is part of onboarding flow (default False)
    """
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
        # Get or create Stripe customer
        customer_id = await get_or_create_stripe_customer(user_id)
        
        # Set success/cancel URLs based on onboarding flow
        success_url = 'https://kooder.dev/?onboarding=success' if is_onboarding else STRIPE_SUCCESS_URL
        cancel_url = 'https://kooder.dev/onboarding?checkout=cancel' if is_onboarding else STRIPE_CANCEL_URL
        
        # Build metadata
        metadata = {
            'user_id': user_id,
            'credit_amount': str(request.amount),
            'type': 'credit_purchase'
        }
        
        # Add onboarding flag if applicable
        if is_onboarding:
            metadata['is_onboarding'] = 'true'
        
        # Create checkout session
        session = stripe.checkout.Session.create(
            customer=customer_id,
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': 'usd',
                    'product_data': {
                        'name': 'OpenHands Credits',
                        'description': f'Add ${request.amount:.2f} in credits to your account',
                    },
                    'unit_amount': int(request.amount * 100),  # Convert to cents
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url=success_url,
            cancel_url=cancel_url,
            metadata=metadata
        )
        
        flow_type = "onboarding " if is_onboarding else ""
        logger.info(f"Created {flow_type}checkout session {session.id} for user {user_id}, amount: ${request.amount}")
        return CheckoutSessionResponse(redirect_url=session.url)
        
    except stripe.error.StripeError as e:
        logger.error(f"Stripe error creating checkout session: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create payment session"
        )
    except Exception as e:
        logger.error(f"Unexpected error creating checkout session: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred processing your request"
        )


@app.post('/create-customer-setup-session', response_model=CustomerSetupSessionResponse)
async def create_customer_setup_session(
    user_id: str = Depends(require_user)
) -> CustomerSetupSessionResponse:
    """Create a Stripe setup session for new customers to claim $50 credit."""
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
        billing_store = get_billing_store()
        
        # Check if user already claimed initial credit
        has_claimed = await billing_store.has_claimed_initial_credit(user_id)
        if has_claimed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Initial credit already claimed"
            )
        
        # Get or create Stripe customer
        customer_id = await get_or_create_stripe_customer(user_id)
        
        # Create setup session
        session = stripe.checkout.Session.create(
            customer=customer_id,
            payment_method_types=['card'],
            mode='setup',
            success_url=STRIPE_SETUP_SUCCESS_URL,
            cancel_url=STRIPE_SETUP_CANCEL_URL,
            metadata={
                'user_id': user_id,
                'type': 'initial_setup',
                'initial_credit': '10.00'
            }
        )
        
        logger.info(f"Created setup session {session.id} for user {user_id}")
        return CustomerSetupSessionResponse(redirect_url=session.url)
        
    except stripe.error.StripeError as e:
        logger.error(f"Stripe error creating setup session: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create setup session"
        )
    except Exception as e:
        logger.error(f"Unexpected error creating setup session: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred processing your request"
        )


@app.get('/credits', response_model=CreditsResponse)
async def get_credits(
    user_id: str = Depends(require_user)
) -> CreditsResponse:
    """Get user's current credit balance."""
    if not server_config.enable_billing:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Billing is not enabled"
        )
    
    try:
        balance = await get_user_balance(user_id)
        return CreditsResponse(credits=str(balance))
        
    except Exception as e:
        logger.error(f"Error getting credits for user {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve credit balance"
        )


# Webhook endpoint for Stripe events
@app.post('/webhook')
async def stripe_webhook(request: Request):
    """Handle Stripe webhook events."""
    if not stripe.api_key:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    # Get webhook secret from environment
    endpoint_secret = os.environ.get('STRIPE_WEBHOOK_SECRET', '')
    if not endpoint_secret:
        logger.error("Stripe webhook secret not configured")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    # Get the signature from headers
    signature = request.headers.get('stripe-signature')
    if not signature:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST)
    
    # Get raw body
    body = await request.body()
    
    try:
        # Verify webhook signature
        event = stripe.Webhook.construct_event(
            body, signature, endpoint_secret
        )
    except ValueError:
        # Invalid payload
        logger.error("Invalid webhook payload")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST)
    except stripe.error.SignatureVerificationError:
        # Invalid signature
        logger.error("Invalid webhook signature")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST)
    
    # Handle different event types
    try:
        billing_store = get_billing_store()
        
        if event['type'] == 'checkout.session.completed':
            session = event['data']['object']
            
            # Check if this is a payment or setup session
            if session['mode'] == 'payment':
                # Handle successful payment
                user_id = session['metadata'].get('user_id')
                credit_amount = session['metadata'].get('credit_amount')
                is_onboarding = session['metadata'].get('is_onboarding') == 'true'
                
                if user_id and credit_amount:
                    amount = Decimal(credit_amount)
                    await billing_store.add_credits(
                        user_id=user_id,
                        amount=amount,
                        transaction_type='purchase',
                        description=f'Purchased ${amount} credits',
                        stripe_session_id=session['id']
                    )
                    logger.info(f"Added ${amount} credits to user {user_id}")
                    
                    # If this is part of onboarding, mark onboarding as complete
                    if is_onboarding:
                        try:
                            await billing_store.mark_onboarding_completed(user_id, 'credits')
                            logger.info(f"Marked onboarding complete for user {user_id} via Stripe webhook (credits)")
                        except Exception as onboarding_error:
                            logger.critical(f"CRITICAL: Failed to mark onboarding complete for user {user_id} after payment: {onboarding_error}")
                            # Re-raise so Stripe retries the webhook
                            raise
                    
            elif session['mode'] == 'setup':
                # Handle successful setup (initial $50 credit)
                user_id = session['metadata'].get('user_id')
                initial_credit = session['metadata'].get('initial_credit', '10.00')
                
                if user_id:
                    amount = Decimal(initial_credit)
                    await billing_store.add_credits(
                        user_id=user_id,
                        amount=amount,
                        transaction_type='initial_credit',
                        description='Initial $10 credit bonus',
                        stripe_session_id=session['id']
                    )
                    await billing_store.mark_initial_credit_claimed(user_id)
                    logger.info(f"Added initial ${amount} credits to user {user_id}")
        
        elif event['type'] == 'payment_intent.payment_failed':
            # Handle failed payment
            payment_intent = event['data']['object']
            logger.warning(f"Payment failed for payment intent: {payment_intent['id']}")
            
        # Add other event types as needed
        
        return {"status": "success"}
        
    except Exception as e:
        logger.error(f"Error processing webhook event: {e}")
        # Return success to avoid Stripe retrying
        return {"status": "success"}