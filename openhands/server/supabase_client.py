import os
from supabase import create_client, Client
from openhands.core.logger import openhands_logger as logger

def get_supabase_admin_client() -> Client:
    """
    Create and return a Supabase admin client using service role key.
    This client has elevated permissions for server-side operations.
    """
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_service_role_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    
    if not supabase_url or not supabase_service_role_key:
        logger.error("Missing Supabase credentials. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.")
        raise ValueError("Missing Supabase credentials")
    
    return create_client(supabase_url, supabase_service_role_key)

# Create a singleton instance
supabase_admin_client = get_supabase_admin_client()