# Stripe Integration Setup Guide

This guide will help you set up the Stripe integration for Kooder, enabling AI agents to manage payments, subscriptions, customers, and billing operations.

## Overview

The Stripe integration connects to Stripe's official MCP (Model Context Protocol) server, allowing AI agents to:
- Manage customers and subscriptions
- Create and retrieve payment intents
- Access charge and balance information
- Create products and pricing
- Handle billing operations
- Query payment and subscription data

## Prerequisites

- A Stripe account (test or live mode)
- Admin access to create OAuth applications in Stripe
- Kooder instance with OAuth configured

## Step 1: Create a Stripe Connect Application

1. **Navigate to Stripe Dashboard**
   - Go to https://dashboard.stripe.com/
   - Sign in with your Stripe account
   - Switch to the desired mode (Test or Live)

2. **Access Connect Settings**
   - Go to https://dashboard.stripe.com/settings/applications
   - Or navigate: Settings → Connect → Connect Settings

3. **Create New Application**
   - Click "Create application" or configure existing
   - Fill in the application details:
     - **Application name**: `Kooder MCP Integration`
     - **Description**: `OAuth integration for Kooder AI assistant`
     - **Application icon**: Optional logo/icon
     - **Brand color**: Optional brand color

4. **Configure OAuth Settings**
   - **Redirect URIs**: Add the following:
     - `{YOUR_KOODER_URL}/api/oauth/callback/stripe`
     - Example: `https://kooder.dev/api/oauth/callback/stripe`
     - For local development: `http://localhost:3000/api/oauth/callback/stripe`
   
   - **OAuth Scopes**: Stripe Connect automatically manages scopes
     - Default scope: `read_write` (full access to connected account)

5. **Get Credentials**
   - **Client ID**: Starts with `ca_` (e.g., `ca_xxxxxxxxxxxxx`)
   - **Client Secret**: Starts with `sk_` or `rk_` (keep this secure!)
   - Find these in the "Integration" section of your Connect settings

## Step 2: Configure Kooder Environment

Add the following environment variables to your Kooder instance:

```bash
# Stripe OAuth Configuration
STRIPE_CLIENT_ID=ca_your_stripe_client_id_here
STRIPE_CLIENT_SECRET=sk_your_stripe_secret_here

# OAuth Callback Base URL (your Kooder instance URL)
OAUTH_CALLBACK_BASE_URL=https://your-kooder-instance.com
```

### For Docker Deployments

Add to your `docker-compose.yml` or `.env` file:

```yaml
environment:
  - STRIPE_CLIENT_ID=${STRIPE_CLIENT_ID}
  - STRIPE_CLIENT_SECRET=${STRIPE_CLIENT_SECRET}
  - OAUTH_CALLBACK_BASE_URL=${OAUTH_CALLBACK_BASE_URL}
```

### For Local Development

Add to your `.env` file in the project root:

```bash
STRIPE_CLIENT_ID=ca_your_client_id
STRIPE_CLIENT_SECRET=sk_your_secret_key
OAUTH_CALLBACK_BASE_URL=http://localhost:3000
```

## Step 3: Connect Stripe in Kooder

1. **Open Kooder Settings**
   - Navigate to Settings → MCP Integrations
   - Find the "Stripe" integration card

2. **Connect Your Account**
   - Click "Connect" on the Stripe card
   - You'll be redirected to Stripe's authorization page
   - Select the Stripe account to connect
   - Review the permissions and click "Connect"

3. **Verify Connection**
   - After authorization, you'll be redirected back to Kooder
   - The Stripe card should now show "Connected" status
   - MCP Tools toggle should be enabled by default
   - Connected account information is stored securely

## Step 4: Test the Integration

Once connected, you can test the integration by asking the AI agent:

```
"Show me my Stripe account balance"
"List my recent customers"
"Create a test customer with email test@example.com"
"Show my latest charges"
"List all active subscriptions"
```

## MCP Server Details

- **Server URL**: `https://mcp.stripe.com`
- **Transport**: HTTP/HTTPS
- **Authentication**: OAuth 2.0 Bearer token (Stripe Connect)
- **Protocol**: Model Context Protocol (MCP)

The MCP server is automatically configured after OAuth success.

## Available MCP Tools

The Stripe MCP server provides the following tools to AI agents:

### Customer Management
| Tool | Description |
|------|-------------|
| `stripe_create_customer` | Create a new customer |
| `stripe_get_customer` | Retrieve customer details |
| `stripe_list_customers` | List all customers |
| `stripe_update_customer` | Update customer information |

### Payment Management
| Tool | Description |
|------|-------------|
| `stripe_create_payment_intent` | Create a payment intent |
| `stripe_get_payment_intent` | Retrieve payment intent |
| `stripe_list_charges` | List charges |
| `stripe_get_balance` | Get account balance |

### Product & Pricing
| Tool | Description |
|------|-------------|
| `stripe_create_product` | Create a product |
| `stripe_create_price` | Create pricing for product |
| `stripe_list_products` | List all products |
| `stripe_list_prices` | List all prices |

### Subscription Management
| Tool | Description |
|------|-------------|
| `stripe_create_subscription` | Create subscription |
| `stripe_get_subscription` | Retrieve subscription |
| `stripe_list_subscriptions` | List subscriptions |
| `stripe_update_subscription` | Update subscription |
| `stripe_cancel_subscription` | Cancel subscription |

### Account Information
| Tool | Description |
|------|-------------|
| `stripe_get_account` | Retrieve account details |
| `stripe_list_accounts` | List connected accounts |

## Test Mode vs Live Mode

### Test Mode
- Use test mode credentials for development and testing
- Test data doesn't affect real customers or payments
- Client ID starts with `ca_` (same format for both modes)
- Secret key starts with `sk_test_` or `rk_test_`

### Live Mode
- Use live mode credentials for production
- Handles real customer data and payments
- Secret key starts with `sk_live_` or `rk_live_`
- Requires additional verification and compliance

**Important**: Always test thoroughly in test mode before switching to live mode.

## Troubleshooting

### Connection Failed

**Issue**: OAuth callback fails with "invalid state" or "redirect_uri_mismatch"

**Solution**:
- Verify redirect URI in Stripe Connect settings matches: `{YOUR_URL}/api/oauth/callback/stripe`
- Ensure `OAUTH_CALLBACK_BASE_URL` is set correctly
- Check that your Kooder instance is accessible
- For local development, ensure using `http://localhost:3000` not `127.0.0.1`

### No MCP Tools Available

**Issue**: Connected but no tools appear in agent

**Solution**:
1. Check MCP Tools toggle is enabled (green) on Stripe card
2. Verify OAuth connection:
   - Disconnect and reconnect the integration
   - Check server logs for MCP connection errors
3. Ensure Stripe MCP server is accessible: `https://mcp.stripe.com`

### API Key vs OAuth Token Confusion

**Issue**: "API key vs OAuth token" errors

**Solution**:
- Kooder uses **OAuth Connect**, not API keys
- Don't use restricted API keys or secret keys directly
- Use OAuth flow through the UI for proper token management
- OAuth tokens have broader permissions via Connect

### Permission Denied Errors

**Issue**: "403 Forbidden" when using certain operations

**Solution**:
- Some operations require additional permissions
- Reconnect with full `read_write` scope
- Check Stripe account capabilities and restrictions
- Verify connected account has required features enabled

### Test vs Live Mode Mismatch

**Issue**: Can't see expected data

**Solution**:
- Ensure you're connected to the correct mode (test or live)
- Test mode data is separate from live mode data
- Reconnect to switch between modes
- Check Stripe dashboard is in the correct mode

## Security Best Practices

1. **Keep Secrets Secure**
   - Never commit `STRIPE_CLIENT_SECRET` to version control
   - Use environment variables or secure secret management
   - Rotate secrets if compromised
   - Use separate credentials for test and live modes

2. **Access Control**
   - Only connect Stripe accounts with appropriate permissions
   - Review OAuth permissions before authorizing
   - Use test mode for development and testing
   - Limit access to live mode credentials

3. **PCI Compliance**
   - Never store raw card numbers
   - Use Stripe's secure payment methods
   - Follow PCI DSS compliance guidelines
   - Use Stripe.js for client-side card handling

4. **Token Management**
   - Tokens are stored encrypted in database
   - Disconnect integration when no longer needed
   - Monitor for unusual API usage in Stripe dashboard
   - Set up webhooks for important events

## Webhooks (Optional)

To receive real-time notifications from Stripe:

1. **Configure Webhook Endpoint** (if needed for your use case)
   - Add webhook URL in Stripe dashboard
   - Select events to monitor
   - Verify webhook signature for security

2. **Event Types**
   - `payment_intent.succeeded`
   - `customer.subscription.created`
   - `charge.failed`
   - And many more...

## Monitoring and Logs

- **Stripe Dashboard**: Monitor API requests and errors
- **Kooder Logs**: Check MCP connection and tool usage
- **Rate Limits**: Stripe API has rate limits (varies by account type)
- **Error Tracking**: Monitor failed operations and retries

## Support

For issues or questions:
- **Stripe API Docs**: https://stripe.com/docs/api
- **Stripe MCP Server**: https://docs.stripe.com/mcp
- **Stripe Connect**: https://stripe.com/docs/connect
- **Kooder Documentation**: https://docs.kooder.dev
- **GitHub Issues**: https://github.com/your-org/kooder/issues

## Related Documentation

- [OAuth Integration Guide](../oauth_integration_guide.md)
- [MCP Settings Overview](./mcp_overview.md)
- [Figma Integration Setup](./figma_setup.md)
- [Payment Processing Best Practices](./payment_best_practices.md)
