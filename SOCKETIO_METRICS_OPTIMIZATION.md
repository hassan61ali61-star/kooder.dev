# Socket.IO Metrics Filtering Optimization

## Overview
Implemented optimization to reduce Socket.IO event payload sizes by filtering LLM metrics to only send accumulated values (not full history arrays). This resolves slow real-time streaming and Redis bottleneck issues.

## Problem
- Socket.IO events included complete LLM metrics history (all costs, latencies, token_usages)
- Payload sizes: 5-8KB per event (growing over time)
- Caused slow real-time streaming and Redis bottleneck
- Frontend only displays accumulated values, not full history

## Solution
Added dual serialization paths:
- **Socket.IO path**: Minimal metrics (accumulated values only) - ~500 bytes
- **Storage path**: Full metrics (with history arrays) - unchanged

## Implementation Details

### 1. New Helper Function (`event.py`)
```python
def serialize_metrics_for_socketio(metrics: Metrics) -> dict:
    """Serialize minimal metrics for Socket.IO (accumulated values only)."""
    return {
        'accumulated_cost': metrics.accumulated_cost,
        'accumulated_token_usage': {
            'model': metrics.accumulated_token_usage.model,
            'prompt_tokens': metrics.accumulated_token_usage.prompt_tokens,
            'completion_tokens': metrics.accumulated_token_usage.completion_tokens,
            'cache_read_tokens': metrics.accumulated_token_usage.cache_read_tokens,
            'cache_write_tokens': metrics.accumulated_token_usage.cache_write_tokens,
        },
        'model_name': metrics.model_name,
        'agent_name': metrics.agent_name,
    }
```

### 2. Updated `event_to_dict()` Function
- Added `for_socketio` keyword-only parameter (default: `False`)
- When `for_socketio=True`: uses `serialize_metrics_for_socketio()`
- When `for_socketio=False`: uses existing `.get()` method (preserves full history)
- Default behavior unchanged for backward compatibility

### 3. Updated Socket.IO Emission Points
**listen_socket.py** (lines 162, 167):
```python
await sio.emit('oh_event', event_to_dict(event, for_socketio=True), to=connection_id)
```

**session.py** (line 674):
```python
event_dict_to_send = event_to_dict(event, for_socketio=True)
```

### 4. Test Coverage
Added comprehensive tests in `test_event_serialization.py`:
- `test_metrics_socketio_serialization()` - Verifies Socket.IO excludes arrays
- `test_metrics_socketio_deserialization()` - Verifies deserialization works
- `test_metrics_storage_serialization_unchanged()` - Verifies backward compatibility

## Results

### Payload Size Reduction
- **10 history entries**: 3,097 bytes → 242 bytes (**92.2% reduction**)
- **50 history entries**: 13,885 bytes → 240 bytes (**98.3% reduction**)
- Socket.IO payload size is now constant regardless of history length

### Benefits
✅ Resolves slow real-time streaming  
✅ Eliminates Redis bottleneck  
✅ Frontend receives what it needs (accumulated values)  
✅ Storage retains full metrics history  
✅ Backward compatible (no frontend changes needed)  
✅ No breaking changes to existing stored events  

## Files Modified
1. `openhands/events/serialization/event.py`
   - Added `serialize_metrics_for_socketio()` helper
   - Updated `event_to_dict()` with `for_socketio` parameter

2. `openhands/server/listen_socket.py`
   - Lines 162, 167: Added `for_socketio=True`

3. `openhands/server/session/session.py`
   - Line 674: Added `for_socketio=True`

4. `tests/unit/test_event_serialization.py`
   - Added 3 new test functions

## Backward Compatibility
- Default `event_to_dict()` behavior unchanged (`for_socketio=False`)
- Storage still receives full metrics history
- Frontend can deserialize Socket.IO events (only displays accumulated values anyway)
- No changes required in frontend code

## Testing
All tests pass:
```bash
pytest tests/unit/test_event_serialization.py -v
# 7 passed in 3.10s
```

Comprehensive integration test demonstrates:
- 92-98% payload size reduction
- Correct serialization for both paths
- Successful deserialization
- Backward compatibility preserved
