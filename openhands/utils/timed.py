
"""
Utility for timing outbound API calls and operations.
Logs with [DIAG] marker for filtering.
"""
import time
import functools
from typing import Callable, Any
from openhands.core.logger import openhands_logger as logger


def timed(operation_name: str):
    """
    Decorator to time synchronous and async functions.
    Logs execution time with [DIAG] marker.
    
    Usage:
        @timed("supabase_query")
        async def fetch_user(user_id: str):
            ...
    """
    def decorator(func: Callable) -> Callable:
        if functools.iscoroutinefunction(func):
            @functools.wraps(func)
            async def async_wrapper(*args, **kwargs) -> Any:
                start = time.perf_counter()
                try:
                    result = await func(*args, **kwargs)
                    ms = (time.perf_counter() - start) * 1000
                    logger.info(f"[DIAG] outbound_call operation={operation_name} ms={round(ms, 2)} status=success")
                    return result
                except Exception as e:
                    ms = (time.perf_counter() - start) * 1000
                    logger.info(f"[DIAG] outbound_call operation={operation_name} ms={round(ms, 2)} status=error error={type(e).__name__}")
                    raise
            return async_wrapper
        else:
            @functools.wraps(func)
            def sync_wrapper(*args, **kwargs) -> Any:
                start = time.perf_counter()
                try:
                    result = func(*args, **kwargs)
                    ms = (time.perf_counter() - start) * 1000
                    logger.info(f"[DIAG] outbound_call operation={operation_name} ms={round(ms, 2)} status=success")
                    return result
                except Exception as e:
                    ms = (time.perf_counter() - start) * 1000
                    logger.info(f"[DIAG] outbound_call operation={operation_name} ms={round(ms, 2)} status=error error={type(e).__name__}")
                    raise
            return sync_wrapper
    return decorator


class TimedContext:
    """
    Context manager for timing code blocks.
    
    Usage:
        with TimedContext("database_transaction"):
            # do work
            pass
    """
    def __init__(self, operation_name: str):
        self.operation_name = operation_name
        self.start_time = None
        
    def __enter__(self):
        self.start_time = time.perf_counter()
        return self
        
    def __exit__(self, exc_type, exc_val, exc_tb):
        ms = (time.perf_counter() - self.start_time) * 1000
        status = "error" if exc_type else "success"
        error_info = f" error={exc_type.__name__}" if exc_type else ""
        logger.info(f"[DIAG] outbound_call operation={self.operation_name} ms={round(ms, 2)} status={status}{error_info}")
        return False  # Don't suppress exceptions

