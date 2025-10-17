# Figma Integration Setup Guide

This guide will help you set up the Figma integration for Kooder, enabling AI agents to access your Figma designs, components, and files.

## Overview

The Figma integration connects to Figma's official MCP (Model Context Protocol) server, allowing AI agents to:
- Browse and access your Figma files
- Read design components and styles
- Export images and assets
- Access design tokens
- Read and post comments

## Prerequisites

- A Figma account (free or paid)
- Admin access to create OAuth applications in Figma
- Kooder instance with OAuth configured

## Step 1: Create a Figma OAuth App

1. **Navigate to Figma Developer Portal**
   - Go to https://www.figma.com/developers/apps
   - Sign in with your Figma account

2. **Create New App**
   - Click "Create app" or "New app"
   - Fill in the app details:
     - **App name**: `Kooder MCP Integration` (or your preferred name)
     - **Description**: `OAuth integration for Kooder AI assistant`
     - **Website URL**: Your Kooder instance URL (e.g., `https://kooder.dev`)

3. **Configure OAuth Settings**
   - **Redirect URI**: `{YOUR_KOODER_URL}/api/oauth/callback/figma`
     - Example: `https://kooder.dev/api/oauth/callback/figma`
     - For local development: `http://localhost:3000/api/oauth/callback/figma`
   
   - **OAuth Scopes**: Select the following:
     - `mcp:connect` - Required for MCP server access
     - Additional scopes are automatically granted through MCP

4. **Get Credentials**
   - After creating the app, you'll receive:
     - **Client ID**: A unique identifier for your app
     - **Client Secret**: A secret key for authentication (keep this secure!)

## Step 2: Configure Kooder Environment

Add the following environment variables to your Kooder instance:

```bash
# Figma OAuth Configuration
FIGMA_CLIENT_ID=your_figma_client_id_here
FIGMA_CLIENT_SECRET=your_figma_client_secret_here

# OAuth Callback Base URL (your Kooder instance URL)
OAUTH_CALLBACK_BASE_URL=https://your-kooder-instance.com
```

### For Docker Deployments

Add to your `docker-compose.yml` or `.env` file:

```yaml
environment:
  - FIGMA_CLIENT_ID=${FIGMA_CLIENT_ID}
  - FIGMA_CLIENT_SECRET=${FIGMA_CLIENT_SECRET}
  - OAUTH_CALLBACK_BASE_URL=${OAUTH_CALLBACK_BASE_URL}
```

### For Local Development

Add to your `.env` file in the project root:

```bash
FIGMA_CLIENT_ID=your_figma_client_id
FIGMA_CLIENT_SECRET=your_figma_client_secret
OAUTH_CALLBACK_BASE_URL=http://localhost:3000
```

## Step 3: Connect Figma in Kooder

1. **Open Kooder Settings**
   - Navigate to Settings → MCP Integrations
   - Find the "Figma" integration card

2. **Connect Your Account**
   - Click "Connect" on the Figma card
   - You'll be redirected to Figma's authorization page
   - Review the permissions and click "Allow"

3. **Verify Connection**
   - After authorization, you'll be redirected back to Kooder
   - The Figma card should now show "Connected" status
   - MCP Tools toggle should be enabled by default

## Step 4: Test the Integration

Once connected, you can test the integration by asking the AI agent:

```
"Show me my Figma files"
"List the components in [file name]"
"Export the design assets from [file key]"
```

## MCP Server Details

- **Server URL**: `https://mcp.figma.com`
- **Transport**: HTTP/HTTPS
- **Authentication**: OAuth 2.0 Bearer token
- **Protocol**: Model Context Protocol (MCP)

The MCP server is automatically configured after OAuth success.

## Available MCP Tools

The Figma MCP server provides the following tools to AI agents:

| Tool | Description |
|------|-------------|
| `figma_get_file` | Retrieve file structure and content |
| `figma_get_file_nodes` | Get specific nodes from a file |
| `figma_export_images` | Export images from nodes |
| `figma_get_components` | List components in a file |
| `figma_get_styles` | List styles (colors, text, effects) |
| `figma_get_team_projects` | List projects in a team |
| `figma_get_project_files` | List files in a project |
| `figma_get_comments` | Get comments on a file |
| `figma_post_comment` | Post a comment to a file |

## Troubleshooting

### Connection Failed

**Issue**: OAuth callback fails with "invalid state" or "invalid redirect_uri"

**Solution**:
- Verify the redirect URI in Figma app settings matches exactly: `{YOUR_URL}/api/oauth/callback/figma`
- Ensure `OAUTH_CALLBACK_BASE_URL` environment variable is set correctly
- Check that your Kooder instance is accessible from the internet

### No MCP Tools Available

**Issue**: Connected but no tools appear in agent

**Solution**:
1. Check MCP Tools toggle is enabled (green) on Figma card
2. Verify the OAuth token is valid:
   - Disconnect and reconnect the integration
   - Check server logs for MCP connection errors
3. Ensure Figma MCP server is accessible: `https://mcp.figma.com`

### Authorization Errors

**Issue**: "403 Forbidden" or "Unauthorized" when using tools

**Solution**:
- Token may have expired - disconnect and reconnect
- Verify you have access to the Figma files you're trying to access
- Check if your Figma account has the necessary permissions

### Missing Files or Projects

**Issue**: Agent can't see your Figma files

**Solution**:
- Files must be in a team/project visible to the connected account
- Personal drafts may not be accessible via API
- Check file sharing settings in Figma

## Security Best Practices

1. **Keep Secrets Secure**
   - Never commit `FIGMA_CLIENT_SECRET` to version control
   - Use environment variables or secure secret management
   - Rotate secrets if compromised

2. **Access Control**
   - Only connect Figma accounts with appropriate access levels
   - Review OAuth permissions before authorizing
   - Regularly audit connected integrations

3. **Token Management**
   - Tokens are stored encrypted in the database
   - Disconnect integration when no longer needed
   - Monitor for unusual API usage

## Support

For issues or questions:
- **Figma API Docs**: https://www.figma.com/developers/api
- **Figma MCP Server**: https://www.figma.com/developers/mcp
- **Kooder Documentation**: https://docs.kooder.dev
- **GitHub Issues**: https://github.com/your-org/kooder/issues

## Related Documentation

- [OAuth Integration Guide](../oauth_integration_guide.md)
- [MCP Settings Overview](./mcp_overview.md)
- [Stripe Integration Setup](./stripe_setup.md)
