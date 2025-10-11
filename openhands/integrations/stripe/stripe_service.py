"""Stripe Connect API service with OAuth token authentication.

This service allows integrating with connected Stripe accounts using OAuth-acquired access tokens.
"""

import httpx
from typing import Dict, Any, Optional, List
from openhands.core.logger import openhands_logger as logger


class StripeServiceImpl:
    """Stripe Connect API service implementation with OAuth support."""
    
    BASE_URL = "https://api.stripe.com/v1"
    
    def __init__(
        self,
        user_id: str,
        access_token: str,
        stripe_user_id: Optional[str] = None,
        livemode: bool = False,
    ):
        """Initialize Stripe service with OAuth access token.
        
        Args:
            user_id: ID of the user
            access_token: OAuth access token for Stripe API
            stripe_user_id: Connected Stripe account ID
            livemode: Whether the account is in live mode (vs test mode)
        """
        self.user_id = user_id
        self.access_token = access_token
        self.stripe_user_id = stripe_user_id
        self.livemode = livemode
    
    def _get_headers(self) -> Dict[str, str]:
        """Get headers for Stripe API requests."""
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/x-www-form-urlencoded",
            "Stripe-Version": "2023-10-16",  # API version
        }
    
    async def get_account(
        self,
        account_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get Stripe account information.
        
        Args:
            account_id: Specific account ID (optional, uses connected account if not provided)
            
        Returns:
            Account information
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        url = f"{self.BASE_URL}/account"
        if account_id:
            url = f"{self.BASE_URL}/accounts/{account_id}"
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                url,
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def list_accounts(
        self,
        limit: int = 10,
    ) -> Dict[str, Any]:
        """List connected Stripe accounts (for platform accounts).
        
        Args:
            limit: Number of accounts to return
            
        Returns:
            List of accounts
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        params = {
            "limit": limit,
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/accounts",
                headers=self._get_headers(),
                params=params,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def create_payment_intent(
        self,
        amount: int,
        currency: str = "usd",
        payment_method_types: Optional[List[str]] = None,
        description: Optional[str] = None,
        metadata: Optional[Dict[str, str]] = None,
    ) -> Dict[str, Any]:
        """Create a PaymentIntent.
        
        Args:
            amount: Amount in cents
            currency: Three-letter ISO currency code
            payment_method_types: Payment method types to allow
            description: Optional description
            metadata: Optional metadata
            
        Returns:
            Created PaymentIntent
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        data = {
            "amount": amount,
            "currency": currency,
            "payment_method_types[]": payment_method_types or ["card"],
        }
        
        if description:
            data["description"] = description
        
        if metadata:
            for key, value in metadata.items():
                data[f"metadata[{key}]"] = value
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/payment_intents",
                headers=self._get_headers(),
                data=data,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_payment_intent(
        self,
        payment_intent_id: str,
    ) -> Dict[str, Any]:
        """Get a PaymentIntent by ID.
        
        Args:
            payment_intent_id: PaymentIntent ID
            
        Returns:
            PaymentIntent object
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/payment_intents/{payment_intent_id}",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def list_charges(
        self,
        limit: int = 10,
        starting_after: Optional[str] = None,
    ) -> Dict[str, Any]:
        """List charges.
        
        Args:
            limit: Number of charges to return
            starting_after: Cursor for pagination
            
        Returns:
            List of charges
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        params: Dict[str, Any] = {
            "limit": limit,
        }
        
        if starting_after:
            params["starting_after"] = starting_after
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/charges",
                headers=self._get_headers(),
                params=params,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def create_customer(
        self,
        email: Optional[str] = None,
        name: Optional[str] = None,
        description: Optional[str] = None,
        metadata: Optional[Dict[str, str]] = None,
    ) -> Dict[str, Any]:
        """Create a customer.
        
        Args:
            email: Customer email
            name: Customer name
            description: Customer description
            metadata: Optional metadata
            
        Returns:
            Created customer
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        data: Dict[str, Any] = {}
        
        if email:
            data["email"] = email
        
        if name:
            data["name"] = name
        
        if description:
            data["description"] = description
        
        if metadata:
            for key, value in metadata.items():
                data[f"metadata[{key}]"] = value
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/customers",
                headers=self._get_headers(),
                data=data,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_customer(
        self,
        customer_id: str,
    ) -> Dict[str, Any]:
        """Get a customer by ID.
        
        Args:
            customer_id: Customer ID
            
        Returns:
            Customer object
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/customers/{customer_id}",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def list_customers(
        self,
        limit: int = 10,
        starting_after: Optional[str] = None,
    ) -> Dict[str, Any]:
        """List customers.
        
        Args:
            limit: Number of customers to return
            starting_after: Cursor for pagination
            
        Returns:
            List of customers
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        params: Dict[str, Any] = {
            "limit": limit,
        }
        
        if starting_after:
            params["starting_after"] = starting_after
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/customers",
                headers=self._get_headers(),
                params=params,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def create_product(
        self,
        name: str,
        description: Optional[str] = None,
        metadata: Optional[Dict[str, str]] = None,
    ) -> Dict[str, Any]:
        """Create a product.
        
        Args:
            name: Product name
            description: Product description
            metadata: Optional metadata
            
        Returns:
            Created product
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        data: Dict[str, Any] = {
            "name": name,
        }
        
        if description:
            data["description"] = description
        
        if metadata:
            for key, value in metadata.items():
                data[f"metadata[{key}]"] = value
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/products",
                headers=self._get_headers(),
                data=data,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def create_price(
        self,
        product_id: str,
        unit_amount: int,
        currency: str = "usd",
        recurring: Optional[Dict[str, str]] = None,
    ) -> Dict[str, Any]:
        """Create a price for a product.
        
        Args:
            product_id: Product ID
            unit_amount: Amount in cents
            currency: Three-letter ISO currency code
            recurring: Optional recurring billing parameters
            
        Returns:
            Created price
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        data: Dict[str, Any] = {
            "product": product_id,
            "unit_amount": unit_amount,
            "currency": currency,
        }
        
        if recurring:
            for key, value in recurring.items():
                data[f"recurring[{key}]"] = value
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/prices",
                headers=self._get_headers(),
                data=data,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def create_subscription(
        self,
        customer_id: str,
        price_id: str,
        metadata: Optional[Dict[str, str]] = None,
    ) -> Dict[str, Any]:
        """Create a subscription.
        
        Args:
            customer_id: Customer ID
            price_id: Price ID
            metadata: Optional metadata
            
        Returns:
            Created subscription
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        data: Dict[str, Any] = {
            "customer": customer_id,
            "items[0][price]": price_id,
        }
        
        if metadata:
            for key, value in metadata.items():
                data[f"metadata[{key}]"] = value
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.BASE_URL}/subscriptions",
                headers=self._get_headers(),
                data=data,
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
    
    async def get_balance(self) -> Dict[str, Any]:
        """Get account balance.
        
        Returns:
            Balance information
            
        Raises:
            httpx.HTTPStatusError: If API request fails
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.BASE_URL}/balance",
                headers=self._get_headers(),
                timeout=30.0,
            )
            response.raise_for_status()
            return response.json()
