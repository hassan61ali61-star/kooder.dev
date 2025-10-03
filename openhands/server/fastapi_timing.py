"""
FastAPI timing middleware for performance diagnostics.
Logs request timing with [DIAG] marker for filtering.
"""
import time
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response
from openhands.core.logger import openhands_logger as logger


class TimingMiddleware(BaseHTTPMiddleware):
    """Middleware to log request timing with [DIAG] markers."""
    
    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        # Get client-side start time if provided
        client_start = request.headers.get("x-diag-start")
        
        # Record server-side start
        server_start = time.perf_counter()
        
        # Process request
        response = await call_next(request)
        
        # Calculate timing
        server_ms = (time.perf_counter() - server_start) * 1000
        
        # Log with [DIAG] marker
        log_data = {
            "method": request.method,
            "path": request.url.path,
            "status": response.status_code,
            "server_ms": round(server_ms, 2),
        }
        
        if client_start:
            try:
                client_ms = time.time() * 1000 - float(client_start)
                log_data["client_ms"] = round(client_ms, 2)
            except (ValueError, TypeError):
                pass
        
        logger.info(f"[DIAG] request_timing {log_data}")
        
        return response
