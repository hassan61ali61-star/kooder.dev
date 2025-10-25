# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/app.py
#  * Action: REPLACE
#  * Changes: [Added billing router import and include, Added prompt enhancement router]
#  */
import contextlib
import warnings
from contextlib import asynccontextmanager

from openhands.server import shared

with warnings.catch_warnings():
    warnings.simplefilter('ignore')

from fastapi.routing import Mount

from fastapi import FastAPI

import openhands.agenthub  # noqa F401 (registers agents)
from openhands import __version__

# Import individual routers
from openhands.server.routes.conversation import app as conversation_api_router
from openhands.server.routes.feedback import app as feedback_api_router
from openhands.server.routes.files import app as files_api_router
from openhands.server.routes.github import app as github_api_router
from openhands.server.routes.manage_conversations import app as manage_conversation_api_router
from openhands.server.routes.mcp import mcp_server
from openhands.server.routes.public import app as public_api_router
from openhands.server.routes.security import app as security_api_router
from openhands.server.routes.settings import app as settings_router
from openhands.server.routes.trajectory import app as trajectory_router
from openhands.server.routes.billing import app as billing_api_router
from openhands.server.routes.enhance_prompt import app as enhance_prompt_api_router
from openhands.server.routes.waitlist import app as waitlist_api_router
from openhands.server.routes import agent_config as agent_config_routes
from openhands.server.routes.oauth import app as oauth_api_router
from openhands.server.routes.onboarding import app as onboarding_api_router


from openhands.server.shared import conversation_manager # Assuming conversation_manager needs lifespan
from openhands.server.fastapi_timing import TimingMiddleware


mcp_app = mcp_server.http_app(path='/mcp')


def combine_lifespans(*lifespans):
    # Create a combined lifespan to manage multiple session managers
    @contextlib.asynccontextmanager
    async def combined_lifespan(app):
        async with contextlib.AsyncExitStack() as stack:
            for lifespan in lifespans:
                await stack.enter_async_context(lifespan(app))
            yield

    return combined_lifespan

@asynccontextmanager
async def _lifespan(app: FastAPI):
    # Initialize shared services (including Supabase client) on startup
    await shared.initialize_shared_services()
    
    # Use getattr to safely access __aenter__ if conversation_manager exists
    cm = getattr(shared, 'conversation_manager', None)
    if cm and hasattr(cm, '__aenter__'):
         async with cm: # Use async with if available
             yield
    else:
        yield # Proceed without manager context if not applicable

# Create FastAPI app instance
app = FastAPI(
    title='OpenHands',
    description='OpenHands: Code Less, Make More',
    version=__version__,
    lifespan=combine_lifespans(_lifespan, mcp_app.lifespan),
    routes=[Mount(path='/mcp', app=mcp_app)],   
)

# Add timing middleware for diagnostics
app.add_middleware(TimingMiddleware)

# Health check endpoint
@app.get('/health')
async def health():
    return {'status': 'OK'} # Return JSON for health checks usually

# Include all the necessary routers
app.include_router(public_api_router)
app.include_router(files_api_router)
app.include_router(security_api_router)
app.include_router(feedback_api_router)
app.include_router(conversation_api_router)
app.include_router(manage_conversation_api_router)
app.include_router(settings_router)
app.include_router(github_api_router)
app.include_router(trajectory_router)
app.include_router(billing_api_router)
app.include_router(enhance_prompt_api_router)
app.include_router(waitlist_api_router)
app.include_router(agent_config_routes.app)
app.include_router(oauth_api_router)
app.include_router(onboarding_api_router)
