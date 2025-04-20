# FILE STATUS: COMPLETE
# Path: openhands/server/listen_socket.py
# Action: REPLACE
# Changes: [Enhanced WebSocket auth and debug logging]

import time
import os
import uuid
import json
from urllib.parse import parse_qs
import traceback
from typing import Dict, Any, Optional

from socketio.exceptions import ConnectionRefusedError

# CHANGE: Use official supabase-py async imports
from supabase import AsyncClient
from gotrue.errors import AuthApiError # Error type from gotrue used by supabase-py

from openhands.core.logger import openhands_logger as logger
from openhands.events.action import (
    NullAction,
)
from openhands.events.action.agent import RecallAction
from openhands.events.observation import (
    NullObservation,
)
from openhands.events.observation.agent import (
    AgentStateChangedObservation,
    RecallObservation,
)
from openhands.events.serialization import event_to_dict
from openhands.events.stream import AsyncEventStreamWrapper
from openhands.server import shared # Import shared
# Import sio from shared (which is configured in listen.py)
from openhands.server.shared import sio

# Define log structure helper functions to ensure consistency
def create_log_context(connection_id: str, user_id: Optional[str] = None, 
                      conversation_id: Optional[str] = None, 
                      additional_context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """Create a standardized context dictionary for structured logging."""
    # Generate a correlation ID if not provided
    correlation_id = f"corr_{uuid.uuid4().hex[:8]}"
    
    context = {
        "correlation_id": correlation_id,
        "connection_id": connection_id,
        "component": "socket_service",
        "hostname": os.environ.get("HOSTNAME", "unknown"),
        "environment": os.environ.get("DEPLOYMENT_ENV", "unknown"),
        "process_id": os.getpid(),
    }
    
    # Add optional fields if provided
    if user_id:
        context["user_id"] = user_id
    if conversation_id:
        context["conversation_id"] = conversation_id
    if additional_context:
        context.update(additional_context)
        
    return context

def log_structured(level: str, event_name: str, message: str, context: Dict[str, Any], 
                  metrics: Optional[Dict[str, Any]] = None, 
                  error_info: Optional[Dict[str, Any]] = None) -> None:
    """Log with a structured format following the logging framework."""
    log_data = {
        "event": event_name,
        "message": message,
        "context": context
    }
    
    # Add optional metrics
    if metrics:
        log_data["metrics"] = metrics
    
    # Add error information if applicable
    if error_info:
        log_data["error"] = error_info
    
    # Convert to JSON string for logging
    log_str = json.dumps(log_data)
    
    # Log at the appropriate level
    if level == "DEBUG":
        logger.debug(log_str)
    elif level == "INFO":
        logger.info(log_str)
    elif level == "WARNING":
        logger.warning(log_str)
    elif level == "ERROR":
        logger.error(log_str)
    elif level == "CRITICAL":
        logger.critical(log_str)

# Helper function to get Supabase client (using official async client type)
async def _get_supabase() -> AsyncClient:
    """Retrieves the initialized async Supabase client from the shared module."""
    start_time = time.time()
    context = create_log_context("system", additional_context={"operation": "get_supabase_client"})
    
    log_structured(
        "DEBUG", 
        "supabase_client_request", 
        "Attempting to retrieve Supabase client from shared module.",
        context
    )
    
    client = getattr(shared, 'supabase_client', None)
    if client is None:
        # Try emergency initialization if regular initialization failed
        try:
            log_structured(
                "ERROR", 
                "supabase_client_missing", 
                "Supabase client is None, attempting emergency initialization",
                context
            )
            
            from openhands.server.shared import initialize_shared_services
            await initialize_shared_services()
            client = getattr(shared, 'supabase_client', None)
            
            if client:
                log_structured(
                    "INFO", 
                    "supabase_client_emergency_init_success", 
                    "Successfully initialized Supabase client via emergency initialization",
                    context
                )
            else:
                log_structured(
                    "ERROR", 
                    "supabase_client_emergency_init_failed", 
                    "Emergency initialization didn't create a valid Supabase client",
                    context
                )
        except Exception as e:
            error_details = {
                "error_type": type(e).__name__,
                "error_message": str(e),
                "traceback": traceback.format_exc()
            }
            log_structured(
                "ERROR", 
                "supabase_client_emergency_init_error", 
                f"Error during emergency initialization: {e}",
                context,
                error_info=error_details
            )

        # If still None after emergency init, raise error
        if client is None:
            log_structured(
                "ERROR", 
                "supabase_client_unavailable", 
                "Supabase client accessed before initialization or initialization failed.",
                context
            )
            raise ConnectionRefusedError("Authentication service not available. Check server logs.")

    # CHANGE: Check against official AsyncClient type
    if not isinstance(client, AsyncClient):
        error_details = {
            "expected_type": "AsyncClient",
            "actual_type": str(type(client))
        }
        log_structured(
            "ERROR", 
            "supabase_client_invalid_type", 
            f"Incorrect Supabase client type found in shared: {type(client)}. Expected supabase.AsyncClient.",
            context,
            error_info=error_details
        )
        raise ConnectionRefusedError("Internal server error: Invalid authentication service configuration.")
    
    elapsed_time_ms = round((time.time() - start_time) * 1000)
    log_structured(
        "DEBUG", 
        "supabase_client_retrieved", 
        "Retrieved valid Supabase client.",
        context, 
        metrics={"operation_latency_ms": elapsed_time_ms}
    )
    return client

# Top of file, outside any functions
print("SOCKET DEBUG: listen_socket.py loaded")
logger.info("SOCKET DEBUG: listen_socket.py module initialization")

# Use the imported sio instance (configured in listen.py)
@sio.event
async def connect(connection_id: str, environ):
    # ENHANCED DEBUG LOGGING
    # Log raw connection attempt with environment details
    safe_environ = dict(environ)
    # Remove sensitive data before logging
    if 'HTTP_COOKIE' in safe_environ:
        safe_environ['HTTP_COOKIE'] = '[REDACTED]'
    if 'HTTP_AUTHORIZATION' in safe_environ:
        safe_environ['HTTP_AUTHORIZATION'] = '[REDACTED]'
    
    # Add more detailed connection info
    print(f"SOCKET DEBUG: RAW connection attempt with SID={connection_id}")
    print(f"SOCKET DEBUG: Connection origin: {safe_environ.get('HTTP_ORIGIN', 'unknown')}")
    print(f"SOCKET DEBUG: Connection transport: {safe_environ.get('HTTP_UPGRADE', 'unknown')}")
    logger.info(f"SOCKET DEBUG: RAW connection handler invoked for SID: {connection_id}")
    logger.info(f"SOCKET DEBUG: Connection environment: {safe_environ}")
    
    # Regular connection handler code follows
    print(f"SOCKET DEBUG: BASIC CONNECT HANDLER FIRED! SID={connection_id}")
    logger.info(f"SOCKET DEBUG: Basic connect handler fired with SID={connection_id}")
    
    # Create a unique correlation ID for this connection request
    correlation_id = f"conn_{uuid.uuid4().hex[:8]}"
    start_time = time.time()
    
    # Initial context with minimal information
    context = create_log_context(connection_id, additional_context={
        "correlation_id": correlation_id,
        "operation": "socket_connect"
    })
    
    log_structured(
        "INFO", 
        "socket_connection_request", 
        f"Attempting connection for connection_id: {connection_id}",
        context
    )
    
    # Redact sensitive information from environ before logging
    safe_environ = environ.copy() if environ else {}
    if 'QUERY_STRING' in safe_environ and 'token' in safe_environ.get('QUERY_STRING', ''):
        safe_environ['QUERY_STRING'] = '[REDACTED - CONTAINS TOKEN]'
        
    log_structured(
        "DEBUG", 
        "socket_connection_environment", 
        "Connection environment details",
        context,
        additional_context={"safe_environ": safe_environ}
    )
    
    # Track internal state and operational metrics
    state = {
        "user_id": None,
        "conversation_id": None,
        "latest_event_id": -1,
        "events_replayed": 0
    }
    
    try:
        # Parse query parameters
        query_start = time.time()
        query_params = parse_qs(environ.get('QUERY_STRING', ''))
        query_parse_time_ms = round((time.time() - query_start) * 1000)
        
        # ENHANCED DEBUG: Log full query params before sanitizing
        print(f"SOCKET DEBUG: Raw query params: {query_params}")
        
        # Log sanitized query params (remove token)
        safe_params = {k: v for k, v in query_params.items() if k != 'token'}
        safe_params['token'] = ['[REDACTED]'] if 'token' in query_params else None
        
        log_structured(
            "DEBUG", 
            "query_params_parsed", 
            "Parsed query parameters from connection request",
            context,
            additional_context={"safe_params": safe_params},
            metrics={"parse_time_ms": query_parse_time_ms}
        )

        # CHANGE: Check for direct user_id mode
        user_id = query_params.get('user_id', [None])[0]
        skip_verification = query_params.get('skip_token_verification', ['false'])[0].lower() == 'true'
        
        # ENHANCED DEBUG: Log auth method being used
        print(f"SOCKET DEBUG: Auth method - user_id direct: {bool(user_id and skip_verification)}, token: {bool(query_params.get('token', [None])[0])}")
        
        if user_id and skip_verification:
            # Log the direct user_id testing mode
            log_structured(
                "INFO",
                "testing_mode_detected",
                f"TESTING MODE: Using direct user_id {user_id} and skipping token verification",
                context,
                additional_context={"user_id": user_id, "skip_verification": True}
            )
            # Skip token verification completely
            state["user_id"] = user_id
            # Update context with user ID
            context["user_id"] = state["user_id"]
            print(f"SOCKET DEBUG: Using direct user_id: {user_id} (skipping verification)")
        else:
            # Original token verification path
            # 1. Extract Supabase token from query params
            token_extract_start = time.time()
            token = query_params.get('token', [None])[0]
            token_extract_time_ms = round((time.time() - token_extract_start) * 1000)
            
            if not token:
                log_structured(
                    "ERROR", 
                    "token_missing", 
                    "No authentication token provided in query params",
                    context,
                    metrics={"token_extract_time_ms": token_extract_time_ms}
                )
                print("SOCKET DEBUG: No authentication token provided")
                raise ConnectionRefusedError('Authentication token missing')
            
            log_structured(
                "DEBUG", 
                "token_found", 
                "Authentication token extracted from query params",
                context,
                metrics={"token_extract_time_ms": token_extract_time_ms}
            )
            print("SOCKET DEBUG: Authentication token found, proceeding to verify")

            # 2. Verify the token using Supabase admin client
            auth_start_time = time.time()
            
            # 2a. Retrieve Supabase client
            client_start_time = time.time()
            log_structured(
                "DEBUG", 
                "supabase_client_request", 
                "Attempting to get Supabase client for token verification",
                context
            )
            
            supabase_client = await _get_supabase()
            client_time_ms = round((time.time() - client_start_time) * 1000)
            
            log_structured(
                "INFO", 
                "supabase_client_ready", 
                "Got valid Supabase client, proceeding to token verification",
                context,
                metrics={"client_retrieval_time_ms": client_time_ms}
            )

            # 2b. Verify token
            verify_start_time = time.time()
            try:
                # Use the official async client's method
                print("SOCKET DEBUG: Verifying token with Supabase client")
                response = await supabase_client.auth.get_user(token)
                user = response.user
                print(f"SOCKET DEBUG: Token verification result: user={bool(user)}")
            except Exception as e:
                verify_time_ms = round((time.time() - verify_start_time) * 1000)
                error_details = {
                    "error_type": type(e).__name__,
                    "error_message": str(e),
                    "traceback": traceback.format_exc()
                }
                log_structured(
                    "ERROR", 
                    "token_verification_failed", 
                    f"Error during token verification: {e}",
                    context,
                    error_info=error_details,
                    metrics={"verification_time_ms": verify_time_ms}
                )
                print(f"SOCKET DEBUG: Token verification error: {e}")
                raise

            # Handle invalid user response
            if not user:
                verify_time_ms = round((time.time() - verify_start_time) * 1000)
                log_structured(
                    "ERROR", 
                    "token_invalid", 
                    "Invalid or expired token provided",
                    context,
                    metrics={"verification_time_ms": verify_time_ms}
                )
                print("SOCKET DEBUG: Invalid or expired token (no user found)")
                raise ConnectionRefusedError('Invalid authentication token')

            # Successfully verified token
            state["user_id"] = str(user.id)
            verify_time_ms = round((time.time() - verify_start_time) * 1000)
            auth_time_ms = round((time.time() - auth_start_time) * 1000)
            
            # Update context with user ID for subsequent logs
            context["user_id"] = state["user_id"]
            
            log_structured(
                "INFO", 
                "token_verified", 
                f"Token verified successfully for user_id: {state['user_id']}",
                context,
                metrics={
                    "verification_time_ms": verify_time_ms,
                    "total_auth_time_ms": auth_time_ms
                }
            )
            print(f"SOCKET DEBUG: Token verified successfully for user_id: {state['user_id']}")

        # 3. Process conversation parameters
        params_start_time = time.time()
        state["latest_event_id"] = int(query_params.get('latest_event_id', [-1])[0])
        state["conversation_id"] = query_params.get('conversation_id', [None])[0]
        
        if not state["conversation_id"]:
            log_structured(
                "ERROR", 
                "conversation_id_missing", 
                "No conversation_id provided in query params",
                context
            )
            print("SOCKET DEBUG: No conversation_id provided in query params")
            raise ConnectionRefusedError('No conversation_id in query params')
        
        # Update context with conversation ID
        context["conversation_id"] = state["conversation_id"]
        
        log_structured(
            "DEBUG", 
            "conversation_params_processed", 
            f"Conversation parameters processed: conversation_id={state['conversation_id']}, latest_event_id={state['latest_event_id']}",
            context,
            metrics={"params_process_time_ms": round((time.time() - params_start_time) * 1000)}
        )
        print(f"SOCKET DEBUG: Processing conversation: ID={state['conversation_id']}, latest_event_id={state['latest_event_id']}")

        # 4. Load user settings
        settings_start_time = time.time()
        log_structured(
            "DEBUG", 
            "settings_load_started", 
            f"Getting settings store for user {state['user_id']}",
            context
        )
        
        print(f"SOCKET DEBUG: Loading settings for user {state['user_id']}")
        settings_store = await shared.SettingsStoreImpl.get_instance(shared.config, state["user_id"])
        settings = await settings_store.load()
        settings_time_ms = round((time.time() - settings_start_time) * 1000)

        if not settings:
            log_structured(
                "ERROR", 
                "settings_not_found", 
                f"Settings not found for user {state['user_id']}",
                context,
                metrics={"settings_load_time_ms": settings_time_ms}
            )
            print(f"SOCKET DEBUG: Settings not found for user {state['user_id']}")
            raise ConnectionRefusedError(
                'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
            )
        
        log_structured(
            "DEBUG", 
            "settings_loaded", 
            f"Settings loaded successfully for user {state['user_id']}",
            context,
            metrics={"settings_load_time_ms": settings_time_ms}
        )
        print(f"SOCKET DEBUG: Settings loaded successfully for user {state['user_id']}")

        # 5. Join the conversation
        join_start_time = time.time()
        log_structured(
            "INFO", 
            "conversation_join_started", 
            f"Joining conversation {state['conversation_id']} for user {state['user_id']}",
            context
        )
        
        print(f"SOCKET DEBUG: Joining conversation {state['conversation_id']} for user {state['user_id']}")
        # FIX: Remove the github_user_id parameter as it's not needed with Supabase auth
        event_stream = await shared.conversation_manager.join_conversation(
            state["conversation_id"], connection_id, settings, state["user_id"]
        )
        
        join_time_ms = round((time.time() - join_start_time) * 1000)
        log_structured(
            "INFO", 
            "conversation_joined", 
            f"Successfully joined conversation {state['conversation_id']}. Replaying event stream starting after event ID {state['latest_event_id']}",
            context,
            metrics={"conversation_join_time_ms": join_time_ms}
        )
        print(f"SOCKET DEBUG: Successfully joined conversation {state['conversation_id']}")

        # 6. Event stream replay
        replay_start_time = time.time()
        agent_state_changed = None
        async_stream = AsyncEventStreamWrapper(event_stream, state["latest_event_id"] + 1)
        
        print(f"SOCKET DEBUG: Starting event replay from ID {state['latest_event_id'] + 1}")
        async for event in async_stream:
            event_id = getattr(event, "id", "N/A")
            event_type = type(event).__name__
            
            log_structured(
                "DEBUG", 
                "event_replay_processing", 
                f"Processing event for replay: {event_type}, ID: {event_id}",
                context
            )
            
            if isinstance(
                event,
                (NullAction, NullObservation, RecallAction, RecallObservation),
            ):
                log_structured(
                    "DEBUG", 
                    "event_replay_skipped", 
                    f"Skipping replay for Null/Recall event: {event_type}",
                    context
                )
                continue
            elif isinstance(event, AgentStateChangedObservation):
                log_structured(
                    "DEBUG", 
                    "agent_state_changed_saved", 
                    "Found AgentStateChangedObservation, saving for final emission",
                    context
                )
                agent_state_changed = event
            else:
                log_structured(
                    "DEBUG", 
                    "event_replayed", 
                    f"Emitting replayed event to client: {event_type}",
                    context
                )
                await sio.emit('oh_event', event_to_dict(event), to=connection_id)
                state["events_replayed"] += 1

        # Send final agent state if available
        if agent_state_changed:
            log_structured(
                "DEBUG", 
                "agent_state_changed_emitted", 
                "Emitting final AgentStateChangedObservation to client",
                context
            )
            await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
            state["events_replayed"] += 1

        replay_time_ms = round((time.time() - replay_start_time) * 1000)
        total_time_ms = round((time.time() - start_time) * 1000)
        
        log_structured(
            "INFO", 
            "event_replay_complete", 
            f"Finished replaying event stream for conversation {state['conversation_id']}. Replayed {state['events_replayed']} events",
            context,
            metrics={
                "replay_time_ms": replay_time_ms,
                "events_replayed_count": state["events_replayed"],
                "total_connect_time_ms": total_time_ms
            }
        )
        print(f"SOCKET DEBUG: Event replay complete. Replayed {state['events_replayed']} events in {replay_time_ms}ms")

    except AuthApiError as e:
        error_details = {
            "error_type": "AuthApiError",
            "error_message": getattr(e, 'message', str(e)),
            "traceback": traceback.format_exc()
        }
        log_structured(
            "ERROR", 
            "auth_api_error", 
            f"Supabase Auth API error during token verification: {e}",
            context,
            error_info=error_details
        )
        # Provide a slightly more informative message if possible
        error_detail = str(e)
        if hasattr(e, 'message'):
            error_detail = e.message
        print(f"SOCKET DEBUG: Authentication error (AuthApiError): {error_detail}")
        raise ConnectionRefusedError(f'Authentication error: {error_detail}')
    except ConnectionRefusedError as e:
        log_structured(
            "ERROR", 
            "connection_refused", 
            f"Connection refused: {e}",
            context
        )
        print(f"SOCKET DEBUG: Connection refused: {e}")
        raise e  # Re-raise
    except Exception as e:
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        log_structured(
            "ERROR", 
            "connection_unexpected_error", 
            f"Unexpected error during connection process: {e}",
            context,
            error_info=error_details
        )
        print(f"SOCKET DEBUG: Unexpected error during connection: {type(e).__name__}: {e}")
        raise ConnectionRefusedError('Internal server error during authentication')


# --- Other handlers with enhanced logging ---
@sio.event
async def oh_user_action(connection_id: str, data: dict):
    start_time = time.time()
    action_type = data.get("action") if data else "N/A"
    
    # Create context for this operation
    context = create_log_context(connection_id, additional_context={
        "operation": "user_action",
        "action_type": action_type
    })
    
    log_structured(
        "DEBUG", 
        "user_action_received", 
        f"Received user action: {action_type}",
        context,
        additional_context={"data_size": len(str(data)) if data else 0}
    )
    
    try:
        await shared.conversation_manager.send_to_event_stream(connection_id, data)
        
        process_time_ms = round((time.time() - start_time) * 1000)
        log_structured(
            "INFO", 
            "user_action_forwarded", 
            "User action forwarded to event stream",
            context,
            metrics={"processing_time_ms": process_time_ms}
        )
    except Exception as e:
        process_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        log_structured(
            "ERROR", 
            "user_action_error", 
            f"Error processing user action: {e}",
            context,
            error_info=error_details,
            metrics={"processing_time_ms": process_time_ms}
        )
        raise

@sio.event
async def oh_action(connection_id: str, data: dict):
    start_time = time.time()
    action_type = data.get("action") if data else "N/A"
    
    # Create context for this operation
    context = create_log_context(connection_id, additional_context={
        "operation": "agent_action",
        "action_type": action_type
    })
    
    log_structured(
        "DEBUG", 
        "agent_action_received", 
        f"Received agent action: {action_type}",
        context,
        additional_context={"data_size": len(str(data)) if data else 0}
    )
    
    try:
        await shared.conversation_manager.send_to_event_stream(connection_id, data)
        
        process_time_ms = round((time.time() - start_time) * 1000)
        log_structured(
            "INFO", 
            "agent_action_forwarded", 
            "Agent action forwarded to event stream",
            context,
            metrics={"processing_time_ms": process_time_ms}
        )
    except Exception as e:
        process_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        log_structured(
            "ERROR", 
            "agent_action_error", 
            f"Error processing agent action: {e}",
            context,
            error_info=error_details,
            metrics={"processing_time_ms": process_time_ms}
        )
        raise

@sio.event
async def disconnect(connection_id: str):
    start_time = time.time()
    
    # Create context for this operation
    context = create_log_context(connection_id, additional_context={
        "operation": "disconnect"
    })
    
    log_structured(
        "INFO", 
        "client_disconnecting", 
        f"Disconnecting client with connection_id: {connection_id}",
        context
    )
    print(f"SOCKET DEBUG: Client disconnecting, SID={connection_id}")
    
    try:
        await shared.conversation_manager.disconnect_from_session(connection_id)
        
        process_time_ms = round((time.time() - start_time) * 1000)
        log_structured(
            "INFO", 
            "client_disconnected", 
            f"Successfully processed disconnection for: {connection_id}",
            context,
            metrics={"disconnect_processing_time_ms": process_time_ms}
        )
        print(f"SOCKET DEBUG: Successfully processed client disconnection, SID={connection_id}")
    except Exception as e:
        process_time_ms = round((time.time() - start_time) * 1000)
        error_details = {
            "error_type": type(e).__name__,
            "error_message": str(e),
            "traceback": traceback.format_exc()
        }
        log_structured(
            "ERROR", 
            "disconnect_error", 
            f"Error during client disconnection: {e}",
            context,
            error_info=error_details,
            metrics={"disconnect_processing_time_ms": process_time_ms}
        )
        print(f"SOCKET DEBUG: Error during client disconnection: {e}")
        raise