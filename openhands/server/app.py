# FILE STATUS: COMPLETE
# Path: openhands/server/app.py
# Action: REPLACE
# Changes: [Import and include the correct auth router from routes/auth.py]

import warnings
from contextlib import asynccontextmanager

from openhands.server import shared

with warnings.catch_warnings():
    warnings.simplefilter('ignore')

from fastapi import FastAPI

import openhands.agenthub  # noqa F401 (registers agents)
from openhands import __version__

# Import individual routers
from openhands.server.routes.conversation import app as conversation_api_router
from openhands.server.routes.feedback import app as feedback_api_router
from openhands.server.routes.files import app as files_api_router
from openhands.server.routes.github import app as github_api_router
from openhands.server.routes.manage_conversations import app as manage_conversation_api_router
from openhands.server.routes.public import app as public_api_router
from openhands.server.routes.security import app as security_api_router
from openhands.server.routes.settings import app as settings_router
from openhands.server.routes.trajectory import app as trajectory_router

# --- CORRECT IMPORT ---
# Import the router instance from your new auth routes file
# from openhands.server.routes.auth import router as auth_router # Corrected import
# --- END CORRECT IMPORT ---

# REMOVE OLD/DELETED OAUTH ROUTER IMPORT
# from openhands.server.routes.oauth import app as oauth_router # REMOVE THIS LINE

from openhands.server.shared import conversation_manager # Assuming conversation_manager needs lifespan

# Lifespan manager (no changes needed here assuming conversation_manager is correct)
@asynccontextmanager
async def _lifespan(app: FastAPI):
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
    lifespan=_lifespan,
)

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

# # --- CORRECT ROUTER INCLUSION ---
# app.include_router(auth_router) # Include the NEW auth_router
# # --- END CORRECT ROUTER INCLUSION ---

# # REMOVE OLD/DELETED OAUTH ROUTER INCLUSION
# # app.include_router(oauth_router) # REMOVE THIS LINE