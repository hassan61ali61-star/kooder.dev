import asyncio
import os
import queue
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from enum import Enum
from functools import partial
from typing import Any, AsyncIterator, Callable, Iterable, TYPE_CHECKING
import traceback

from openhands.core.logger import openhands_logger as logger
from openhands.events.action.plan import PlanAction
from openhands.events.event import Event, EventSource
from openhands.events.serialization.event import event_from_dict, event_to_dict
from openhands.io import json
from openhands.storage import FileStore
from openhands.storage.locations import (
    get_conversation_dir,
    get_conversation_event_filename,
    get_conversation_events_dir,
)
from openhands.utils.async_utils import call_sync_from_async
from openhands.utils.shutdown_listener import should_continue

if TYPE_CHECKING:
    # This is to avoid circular import, EventStream is used in type hints for callbacks
    _EventStreamSelf = Any
else:
    _EventStreamSelf = 'EventStream'


class EventStreamSubscriber(str, Enum):
    AGENT_CONTROLLER = 'agent_controller'
    SECURITY_ANALYZER = 'security_analyzer'
    RESOLVER = 'openhands_resolver'
    SERVER = 'server'
    RUNTIME = 'runtime'
    MEMORY = 'memory'
    MAIN = 'main'
    TEST = 'test'


async def session_exists(
    sid: str, file_store: FileStore, user_id: str | None # Allow user_id to be None
) -> bool:
    # Log session existence check start
    logger.debug(f"session_exists called with sid={sid}, user_id={user_id}")
    directory = get_conversation_dir(sid, user_id)
    logger.debug(f"Computed conversation directory: {directory}")
    try:
        logger.debug("Calling file_store.list to check session directory existence...")
        await call_sync_from_async(file_store.list, directory)
        logger.debug("file_store.list completed successfully, session exists")
        return True
    except FileNotFoundError as e:
        logger.debug(f"FileNotFoundError: session directory not found: {e}")
        return False
    except Exception as e:
        logger.debug(f"Unexpected error in session_exists: {e}")
        raise


class AsyncEventStreamWrapper:
    def __init__(self, event_stream: 'EventStream', *args: Any, **kwargs: Any) -> None:
        self.event_stream = event_stream
        self.args = args
        self.kwargs = kwargs

    async def __aiter__(self) -> AsyncIterator[Event]:
        loop = asyncio.get_running_loop()

        # Create an async generator that yields events
        for event in self.event_stream.get_events(*self.args, **self.kwargs):
            # Run the blocking get_events() in a thread pool
            def get_event(e: Event = event) -> Event:
                return e

            yield await loop.run_in_executor(None, get_event)

class EventStream:
    sid: str
    user_id: str | None
    agent_name: str | None
    file_store: FileStore
    secrets: dict[str, str]
    # For each subscriber ID, there is a map of callback functions - useful
    # when there are multiple listeners
    _subscribers: dict[str, dict[str, Callable[[Event, _EventStreamSelf], None]]] # Callback now takes Event and EventStream
    _cur_id: int = 0
    _lock: threading.Lock
    _queue: queue.Queue[Event]
    _queue_thread: threading.Thread
    _queue_loop: asyncio.AbstractEventLoop | None
    _thread_pools: dict[str, dict[str, ThreadPoolExecutor]]
    _thread_loops: dict[str, dict[str, asyncio.AbstractEventLoop]]

    def __init__(self, sid: str, file_store: FileStore, user_id: str | None, agent_name: str | None = None):
        # Log session initialization
        logger.debug(f"Initializing EventStream for sid={sid}, user_id={user_id}, agent_name={agent_name}")
        self.sid = sid
        self.file_store = file_store
        self.user_id = user_id
        self.agent_name = agent_name
        self._stop_flag = threading.Event()
        self._closed = False
        self._queue: queue.Queue[Event] = queue.Queue()
        self._thread_pools = {}
        self._thread_loops = {}
        self._queue_loop = None
        self._queue_thread = threading.Thread(target=self._run_queue_loop, name=f"EventStreamQueue-{sid}-{agent_name or 'shared'}")
        self._queue_thread.daemon = True
        self._queue_thread.start()
        self._subscribers = {}
        self._lock = threading.Lock()
        self._cur_id = 0
        self.secrets = {}

        # load the stream
        self.__post_init__()
        

    def __post_init__(self) -> None:
        # Log retrieval of stored events
        logger.debug(f"Retrieving events for session {self.sid}, user {self.user_id}, agent {self.agent_name}")
        
        all_event_filenames = []

        # Path 1: Current agent-specific path
        events_dir_agent_specific = get_conversation_events_dir(self.sid, self.user_id, self.agent_name)
        try:
            all_event_filenames.extend(self.file_store.list(events_dir_agent_specific))
            logger.debug(f"Found {len(all_event_filenames)} events in agent-specific path: {events_dir_agent_specific}")
        except FileNotFoundError:
            logger.debug(f'No events found for session {self.sid}, agent {self.agent_name} at {events_dir_agent_specific}')

        # Path 2: Fallback to shared path if agent_name is specified and agent-specific path yielded no events
        # This helps load history if transitioning from shared to agent-specific for an existing session
        if self.agent_name and not all_event_filenames:
            events_dir_shared = get_conversation_events_dir(self.sid, self.user_id, None)
            try:
                shared_events = self.file_store.list(events_dir_shared)
                all_event_filenames.extend(shared_events)
                logger.debug(f"Found {len(shared_events)} events in shared path (fallback): {events_dir_shared}")
            except FileNotFoundError:
                logger.debug(f'No events found at shared path {events_dir_shared} either.')
        
        # Path 3: Legacy fallback (user_id/sid swap, shared events)
        # This is typically for older sessions before user_id was consistently in the primary path slot.
        # This should ideally also check a shared path (agent_name=None).
        if not all_event_filenames and self.user_id: # Only if user_id was present
            # Assuming the legacy structure had sid where user_id is now, and user_id where sid is now.
            # And it was a shared event log.
            events_dir_legacy_shared = get_conversation_events_dir(sid=self.user_id, user_id=self.sid, agent_name=None)
            try:
                legacy_events = self.file_store.list(events_dir_legacy_shared)
                all_event_filenames.extend(legacy_events)
                logger.debug(f"Found {len(legacy_events)} events in legacy shared path (fallback): {events_dir_legacy_shared}")
            except FileNotFoundError:
                logger.debug(f'No events found for session {self.sid} at legacy shared path {events_dir_legacy_shared}')
        
        # Deduplicate filenames in case fallbacks listed the same directory (e.g., agent_name=None initially)
        # This is unlikely if paths are truly distinct but safe.
        unique_event_filenames = sorted(list(set(all_event_filenames)))

        if not unique_event_filenames:
            self._cur_id = 0
            return

        # if we have events, we need to find the highest id to prepare for new events
        for event_str in unique_event_filenames:
            id_val = self._get_id_from_filename(event_str)
            if id_val >= self._cur_id:
                self._cur_id = id_val + 1
        logger.debug(f"Event stream for agent '{self.agent_name}' initialized. Next event ID will be: {self._cur_id}")


    def _init_thread_loop(self, subscriber_id: str, callback_id: str) -> None:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        if subscriber_id not in self._thread_loops:
            self._thread_loops[subscriber_id] = {}
        self._thread_loops[subscriber_id][callback_id] = loop

    def close(self) -> None:
        """Close the event stream, ensuring all pending events are written first."""
        # === VERIFICATION LOGS FOR STREAM.PY ===
        # In EventStream.close method:
        if self._closed:
            logger.debug(f"🐬verify_fixes: EventStream already closed for {self.sid}/{self.agent_name}")
            return
        
        queue_size = self._queue.qsize()
        logger.debug(f"🐬verify_fixes: Closing EventStream for {self.sid}/{self.agent_name} with {queue_size} events in queue")
        
        # Set closed flag to prevent new events
        self._closed = True
        
        # Give queue thread time to process remaining events
        max_wait = 5.0  # Maximum seconds to wait for queue to empty
        start_time = time.time()
        
        while not self._queue.empty() and (time.time() - start_time) < max_wait:
            current_size = self._queue.qsize()
            logger.debug(f"🐬verify_fixes: Waiting for queue to flush... {current_size} events remaining")
            time.sleep(0.1)
        
        final_size = self._queue.qsize()
        if final_size == 0:
            logger.debug(f"🐬verify_fixes: ✅ Successfully flushed all events before closing {self.sid}/{self.agent_name}")
        else:
            logger.warning(f"🐬verify_fixes: ⚠️ Closing with {final_size} events still in queue for {self.sid}/{self.agent_name}")
        
        # Now stop the processing thread
        self._stop_flag.set()
        if self._queue_thread.is_alive():
            self._queue_thread.join(timeout=5.0)
            if self._queue_thread.is_alive():
                logger.warning(
                    f"EventStream queue thread for sid={self.sid}, agent={self.agent_name} "
                    f"did not terminate gracefully."
                )
        
        # Clean up subscribers
        subscriber_ids = list(self._subscribers.keys())
        for subscriber_id in subscriber_ids:
            callback_ids = list(self._subscribers[subscriber_id].keys())
            for callback_id in callback_ids:
                self._clean_up_subscriber(subscriber_id, callback_id)
        
        # Clear any remaining items in queue
        while not self._queue.empty():
            try:
                self._queue.get_nowait()
            except queue.Empty:
                break
        
        logger.debug(f"EventStream closed for sid={self.sid}, agent={self.agent_name}")

    def _clean_up_subscriber(self, subscriber_id: str, callback_id: str) -> None:
        logger.debug(f"Cleaning up subscriber {subscriber_id}/{callback_id} for agent {self.agent_name}")
        if subscriber_id not in self._subscribers:
            logger.warning(f'Subscriber not found during cleanup: {subscriber_id}')
            return
        if callback_id not in self._subscribers[subscriber_id]:
            logger.warning(f'Callback not found during cleanup: {callback_id}')
            return
        
        # Stop and close the asyncio event loop for the subscriber thread
        if (
            subscriber_id in self._thread_loops
            and callback_id in self._thread_loops[subscriber_id]
        ):
            loop = self._thread_loops[subscriber_id][callback_id]
            if loop.is_running():
                loop.call_soon_threadsafe(loop.stop) # Request stop
            # Give some time for tasks to finish, then close
            # Note: Direct loop.close() can be problematic if tasks are pending.
            # Consider a more robust shutdown if issues arise.
            try:
                # Ensure all tasks are given a chance to complete or cancel
                # This is a simplified shutdown. For robust handling, might need to gather all tasks and await/cancel them.
                # loop.run_until_complete(loop.shutdown_asyncgens()) # If using async generators
                # loop.run_until_complete(loop.shutdown_default_executor()) # If using default executor
                if not loop.is_closed():
                    loop.close()
            except Exception as e:
                logger.warning(
                    f'Error closing loop for {subscriber_id}/{callback_id} on agent {self.agent_name}: {e}'
                )
            del self._thread_loops[subscriber_id][callback_id]

        # Shutdown the ThreadPoolExecutor
        if (
            subscriber_id in self._thread_pools
            and callback_id in self._thread_pools[subscriber_id]
        ):
            pool = self._thread_pools[subscriber_id][callback_id]
            pool.shutdown(wait=True) # Wait for tasks to complete
            del self._thread_pools[subscriber_id][callback_id]

        del self._subscribers[subscriber_id][callback_id]
        logger.debug(f"Finished cleaning up subscriber {subscriber_id}/{callback_id} for agent {self.agent_name}")

    @staticmethod
    def _get_id_from_filename(filename: str) -> int:
        try:
            # Ensure we only split the actual filename, not directory parts
            return int(os.path.basename(filename).split('.')[0])
        except ValueError:
            logger.warning(f'get id from filename ({filename}) failed.')
            return -1

    def get_events(
        self,
        start_id: int = 0,
        end_id: int | None = None,
        reverse: bool = False,
        filter_out_type: tuple[type[Event], ...] | None = None,
        filter_hidden: bool = False,
    ) -> Iterable[Event]:
        """
        Retrieve events from the event stream, optionally filtering out events of a given type
        and events marked as hidden.

        Args:
            start_id: The ID of the first event to retrieve. Defaults to 0.
            end_id: The ID of the last event to retrieve. Defaults to the last event in the stream.
            reverse: Whether to retrieve events in reverse order. Defaults to False.
            filter_out_type: A tuple of event types to filter out. Typically used to filter out backend events from the agent.
            filter_hidden: If True, filters out events with the 'hidden' attribute set to True.

        Yields:
            Events from the stream that match the criteria.
        """
        # Log event retrieval parameters
        logger.debug(f"Retrieving events for session {self.sid}, user {self.user_id}, agent {self.agent_name}, start_id={start_id}, end_id={end_id}, reverse={reverse}")

        def should_filter(event: Event) -> bool:
            if filter_hidden and hasattr(event, 'hidden') and event.hidden:
                return True
            if filter_out_type is not None and isinstance(event, filter_out_type):
                return True
            return False

        if reverse:
            current_event_id = (self._cur_id - 1) if end_id is None else end_id
            while current_event_id >= start_id and should_continue():
                try:
                    event = self.get_event(current_event_id)
                    # quick probe 2 – inside events/stream.py get_events(), just before `if filter_hidden …`
                    if isinstance(event, PlanAction):
                        logger.debug("PLAN‑DEBUG on read : hidden attr present? %s", hasattr(event, 'hidden'))
                    if not should_filter(event):
                        yield event
                except FileNotFoundError:
                    logger.debug(f'No event found for ID {current_event_id} (reverse iteration) on agent {self.agent_name}')
                current_event_id -= 1
        else:
            current_event_id = start_id
            while should_continue():
                if end_id is not None and current_event_id > end_id:
                    break
                try:
                    event = self.get_event(current_event_id)
                    # quick probe 2 – inside events/stream.py get_events(), just before `if filter_hidden …`
                    if isinstance(event, PlanAction):
                        logger.debug("PLAN‑DEBUG on read : hidden attr present? %s", hasattr(event, 'hidden'))
                    if not should_filter(event):
                        yield event
                except FileNotFoundError:
                    logger.debug(f"No event found for ID {current_event_id} (forward iteration) on agent {self.agent_name}, stopping.")
                    break # Stop if an event ID is missing in sequential order
                current_event_id += 1

    def get_event(self, id: int) -> Event:
        # Path 1: Try with current agent_name and user_id
        filename_agent_specific = get_conversation_event_filename(self.sid, id, self.user_id, self.agent_name)
        try:
            content = self.file_store.read(filename_agent_specific)
            data = json.loads(content)
            evt = event_from_dict(data)
            # LOG LOCATION 2: in EventStream.get_event, just after event_from_dict
            logger.debug("STREAM‑LOAD: id=%s type=%s hidden=%s",
                         id, type(evt).__name__, getattr(evt, 'hidden', None))
            return evt
        except FileNotFoundError:
            logger.debug(f"Event id={id} not found at agent-specific path for agent '{self.agent_name}': {filename_agent_specific}")

            # Path 2: Fallback to shared path (agent_name=None) if an agent_name was originally specified
            if self.agent_name is not None:
                filename_shared = get_conversation_event_filename(self.sid, id, self.user_id, None)
                try:
                    content = self.file_store.read(filename_shared)
                    data = json.loads(content)
                    evt = event_from_dict(data)
                    # LOG LOCATION 2: in EventStream.get_event, just after event_from_dict (fallback path 1)
                    logger.debug("STREAM‑LOAD: id=%s type=%s hidden=%s",
                                 id, type(evt).__name__, getattr(evt, 'hidden', None))
                    logger.debug(f"Found event id={id} in shared path (fallback 1) for agent '{self.agent_name}': {filename_shared}")
                    return evt
                except FileNotFoundError:
                    logger.debug(f"Event id={id} not found at shared path for agent '{self.agent_name}': {filename_shared}")
            
            # Path 3: Legacy fallback (user_id/sid swap, shared events)
            # This is tried if user_id was present, as the original fallback logic implied.
            if self.user_id:
                # Assuming sid was old user_id, and user_id was old sid, and events were shared.
                filename_legacy_shared = get_conversation_event_filename(sid=self.user_id, id=id, user_id=self.sid, agent_name=None)
                try:
                    content = self.file_store.read(filename_legacy_shared)
                    data = json.loads(content)
                    evt = event_from_dict(data)
                    # LOG LOCATION 2: in EventStream.get_event, just after event_from_dict (fallback path 2)
                    logger.debug("STREAM‑LOAD: id=%s type=%s hidden=%s",
                                 id, type(evt).__name__, getattr(evt, 'hidden', None))
                    logger.debug(f"Found event id={id} in legacy shared path (fallback 2) for agent '{self.agent_name}': {filename_legacy_shared}")
                    return evt
                except FileNotFoundError:
                    logger.debug(f"Event id={id} not found at legacy shared path for agent '{self.agent_name}': {filename_legacy_shared}")

            # If all fallbacks fail, raise the error for the primary (agent-specific) path
            raise FileNotFoundError(f"Event file not found for id {id} for agent '{self.agent_name}' at primary path {filename_agent_specific} or any fallback paths.")

    def get_latest_event(self) -> Event:
        if self._cur_id == 0:
            raise FileNotFoundError(f"No events in the stream for agent '{self.agent_name}' to get the latest event.")
        return self.get_event(self._cur_id - 1)

    def get_latest_event_id(self) -> int:
        return self._cur_id - 1

    def subscribe(
        self,
        subscriber_id: EventStreamSubscriber,
        callback: Callable[[Event, _EventStreamSelf], None], # Callback now takes Event and EventStream
        callback_id: str,
    ) -> None:
        sub_id_val = subscriber_id.value
        initializer = partial(self._init_thread_loop, sub_id_val, callback_id) # Use .value for Enum
        # Using a more descriptive thread name prefix
        thread_name = f"EventStream-{self.sid}-{self.agent_name or 'shared'}-{sub_id_val}-{callback_id}"
        pool = ThreadPoolExecutor(max_workers=1, thread_name_prefix=thread_name, initializer=initializer)
        
        if sub_id_val not in self._subscribers:
            self._subscribers[sub_id_val] = {}
            self._thread_pools[sub_id_val] = {}

        if callback_id in self._subscribers[sub_id_val]:
            # Clean up existing before re-subscribing to avoid resource leaks
            logger.warning(f'Callback ID {callback_id} on subscriber {sub_id_val} for agent {self.agent_name} already exists. Cleaning up old one first.')
            self._clean_up_subscriber(sub_id_val, callback_id)
            # raise ValueError(
            #     f'Callback ID on subscriber {subscriber_id.value} already exists: {callback_id}'
            # )

        self._subscribers[sub_id_val][callback_id] = callback
        self._thread_pools[sub_id_val][callback_id] = pool
        logger.debug(f"Subscribed {sub_id_val}/{callback_id} to event stream for sid={self.sid}, agent={self.agent_name or 'shared'}")


    def unsubscribe(
        self, subscriber_id: EventStreamSubscriber, callback_id: str
    ) -> None:
        sub_id_val = subscriber_id.value
        if sub_id_val not in self._subscribers:
            logger.warning(f'Subscriber not found during unsubscribe: {sub_id_val} for agent {self.agent_name}')
            return

        if callback_id not in self._subscribers[sub_id_val]:
            logger.warning(f'Callback not found during unsubscribe for {sub_id_val}: {callback_id} for agent {self.agent_name}')
            return

        self._clean_up_subscriber(sub_id_val, callback_id)
        logger.debug(f"Unsubscribed {sub_id_val}/{callback_id} from event stream for sid={self.sid}, agent={self.agent_name or 'shared'}")


    def add_event(self, event: Event, source: EventSource) -> None:
        if event.id != Event.INVALID_ID:
            raise ValueError(
                f'Event already has an ID:{event.id}. It was probably added back to the EventStream for agent {self.agent_name} from inside a handler, triggering a loop.'
            )
        
        with self._lock:
            while True:
                candidate = self._cur_id
                filename = get_conversation_event_filename(
                    self.sid, candidate, self.user_id, self.agent_name
                )
                try:
                    # Check if file already exists by trying to read it
                    self.file_store.read(filename)
                    # If we get here, file exists - advance to next ID
                    self._cur_id += 1
                except FileNotFoundError:
                    # File doesn't exist, we can use this ID
                    event._id = candidate
                    self._cur_id = candidate + 1
                    break
        
        event_type_name = type(event).__name__
        logger.debug(f'🔍plan_debugging: Adding {event_type_name} id={event.id} from {source.name} to stream for agent {self.agent_name or "shared"}')
        
        event._timestamp = datetime.now().isoformat()
        event._source = source  # type: ignore [attr-defined]
        data = event_to_dict(event)
        
        # Add logging here to see the serialized data
        if isinstance(event, PlanAction):
            logger.debug(f'🔍plan_debugging: PlanAction serialized data: {json.dumps(data, indent=2)}')
        
        # quick probe 1 – inside events/stream.py add_event()
        if isinstance(event, PlanAction):
            logger.debug("PLAN‑DEBUG on write: wait_for_response=%s  hidden=%s",
                        getattr(event, 'wait_for_response', None),
                        getattr(event, 'hidden', None))
        
        data = self._replace_secrets(data)
        
        if event.id is not None:
            filename_to_write = get_conversation_event_filename(self.sid, event.id, self.user_id, self.agent_name)
            logger.debug(f"🔍plan_debugging: Writing {event_type_name} with id={event.id} to {filename_to_write}")
            try:
                # LOG LOCATION 1: in EventStream.add_event, just before write
                logger.debug("STREAM‑ADD: id=%s type=%s hidden=%s",
                             event.id, type(event).__name__, getattr(event, 'hidden', None))
                self.file_store.write(filename_to_write, json.dumps(data))
                logger.debug(f"🔍plan_debugging: Successfully wrote {event_type_name} to storage")
                
                # Immediately read it back to verify
                if isinstance(event, PlanAction):
                    read_back = self.file_store.read(filename_to_write)
                    logger.debug(f"🔍plan_debugging: Read back PlanAction from storage: {read_back}")
            except Exception as e:
                logger.error(f"🔍plan_debugging: Failed to write {event_type_name}: {e}", exc_info=True)
        
        self._queue.put(event)

    def update_event(self, event: Event) -> None:
        """Update an existing event in storage. The event must have a valid ID."""
        if event.id == Event.INVALID_ID:
            raise ValueError(
                f'Cannot update event without a valid ID for agent {self.agent_name}'
            )
        
        event_type_name = type(event).__name__
        logger.debug(f'🔍plan_debugging: Updating {event_type_name} id={event.id} in stream for agent {self.agent_name or "shared"}')
        
        # Serialize the event
        data = event_to_dict(event)
        
        # Add logging for PlanAction updates
        if isinstance(event, PlanAction):
            logger.debug(f'🔍plan_debugging: PlanAction update serialized data: {json.dumps(data, indent=2)}')
        
        data = self._replace_secrets(data)
        
        # Write the updated event back to storage
        filename = get_conversation_event_filename(self.sid, event.id, self.user_id, self.agent_name)
        logger.debug(f"🔍plan_debugging: Writing updated {event_type_name} with id={event.id} to {filename}")
        try:
            self.file_store.write(filename, json.dumps(data))
            logger.debug(f"🔍plan_debugging: Successfully updated {event_type_name} in storage")
        except Exception as e:
            logger.error(f"🔍plan_debugging: Failed to update {event_type_name}: {e}", exc_info=True)

    def set_secrets(self, secrets: dict[str, str]) -> None:
        self.secrets = secrets.copy()

    def update_secrets(self, secrets: dict[str, str]) -> None:
        self.secrets.update(secrets)

    def _replace_secrets(self, data: dict[str, Any]) -> dict[str, Any]:
        """
        Recursively replace secrets in data structures with cycle detection.
        
        Protects against:
        - Deeply nested structures (MCP schemas can be 50+ levels deep)
        - Circular references (prevents infinite recursion)
        - Memory exhaustion
        
        Security: Ensures secrets are replaced even at deep nesting levels.
        Increased MAX_DEPTH to 100 to handle complex MCP tool schemas.
        """
        MAX_DEPTH = 100  # Increased from 20 to handle MCP schemas
        
        def recursive_replace(current_data, depth, visited):
            # Cycle detection: Check if we've seen this object before
            obj_id = id(current_data)
            if obj_id in visited:
                logger.debug(f"Circular reference detected in _replace_secrets at depth {depth}")
                return current_data  # Break cycle, don't process again
            
            # Depth limit protection
            if depth > MAX_DEPTH:
                logger.warning(
                    f"Max recursion depth {MAX_DEPTH} reached in _replace_secrets at depth {depth}. "
                    f"Data type: {type(current_data).__name__}. This may indicate a very deeply nested structure."
                )
                # Still attempt to replace secrets in strings at max depth
                if isinstance(current_data, str):
                    temp_val = current_data
                    for secret_val in self.secrets.values():
                        if secret_val and isinstance(secret_val, str) and secret_val in temp_val:
                            temp_val = temp_val.replace(secret_val, '<secret_hidden>')
                    return temp_val
                return current_data
            
            # Mark this object as visited for cycle detection
            # Only track mutable containers (dict/list) to avoid memory overhead
            if isinstance(current_data, (dict, list)):
                visited.add(obj_id)
            
            try:
                if isinstance(current_data, dict):
                    new_dict = {}
                    for key, value in current_data.items():
                        new_dict[key] = recursive_replace(value, depth + 1, visited)
                    return new_dict
                elif isinstance(current_data, list):
                    new_list = []
                    for item in current_data:
                        new_list.append(recursive_replace(item, depth + 1, visited))
                    return new_list
                elif isinstance(current_data, str):
                    temp_val = current_data
                    for secret_val in self.secrets.values():
                        if secret_val and isinstance(secret_val, str) and secret_val in temp_val:
                            temp_val = temp_val.replace(secret_val, '<secret_hidden>')
                    return temp_val
                return current_data
            finally:
                # Clean up visited set to avoid memory leaks
                if isinstance(current_data, (dict, list)):
                    visited.discard(obj_id)
        
        return recursive_replace(data, 0, set())


    def _run_queue_loop(self) -> None:
        self._queue_loop = asyncio.new_event_loop()
        asyncio.set_event_loop(self._queue_loop)
        try:
            logger.debug(f"Starting event processing queue loop for sid={self.sid}, agent={self.agent_name or 'shared'}")
            self._queue_loop.run_until_complete(self._process_queue())
        except Exception as e:
            logger.error(f"Exception in _run_queue_loop for sid={self.sid}, agent={self.agent_name or 'shared'}: {e}", exc_info=True)
        finally:
            if self._queue_loop and not self._queue_loop.is_closed():
                self._queue_loop.close()
            logger.debug(f"Event processing queue loop stopped for sid={self.sid}, agent={self.agent_name or 'shared'}")


    async def _process_queue(self) -> None:
        """Process events from the queue, respecting the closed state."""
        while should_continue() and not self._stop_flag.is_set():
            event_to_process: Event | None = None
            try:
                # Don't accept new events if we're closed
                if self._closed and self._queue.empty():
                    logger.debug(
                        f"EventStream closed and queue empty for sid={self.sid}, "
                        f"agent={self.agent_name}. Stopping queue processing."
                    )
                    break
                    
                event_to_process = self._queue.get(timeout=0.1)
            except queue.Empty:
                await asyncio.sleep(0.01)
                continue
            
            if event_to_process is None:
                continue
            # Process the event to all subscribers
            subscriber_keys = list(self._subscribers.keys())
            for key_sub_id_val in subscriber_keys:
                if key_sub_id_val not in self._subscribers:
                    continue
                    
                callbacks_for_sub = self._subscribers[key_sub_id_val]
                callback_ids = list(callbacks_for_sub.keys())
                
                for cb_id in callback_ids:
                    if cb_id not in callbacks_for_sub:
                        continue
                    actual_callback = callbacks_for_sub[cb_id]
                    thread_pool = self._thread_pools.get(key_sub_id_val, {}).get(cb_id)
                    if thread_pool and not getattr(thread_pool, '_shutdown', True):
                        try:
                            future = thread_pool.submit(
                                actual_callback, event_to_process, self
                            )
                            future.add_done_callback(
                                self._make_error_handler(cb_id, key_sub_id_val)
                            )
                        except RuntimeError as e:
                            logger.error(
                                f"RuntimeError submitting task to pool for "
                                f"{key_sub_id_val}/{cb_id} (agent {self.agent_name}): {e}"
                            )
                        except Exception as e:
                            logger.error(
                                f"Error submitting task to pool for "
                                f"{key_sub_id_val}/{cb_id} (agent {self.agent_name}): {e}",
                                exc_info=True
                            )
                    elif thread_pool and getattr(thread_pool, '_shutdown', False):
                        logger.warning(
                            f"ThreadPoolExecutor for {key_sub_id_val}/{cb_id} "
                            f"(agent {self.agent_name}) is shutdown. Cannot submit event."
                        )
                    else:
                        logger.warning(
                            f"ThreadPoolExecutor not found or already shutdown for "
                            f"{key_sub_id_val}/{cb_id} (agent {self.agent_name})."
                        )
        
        logger.debug(
            f"Queue processing loop exited for sid={self.sid}, agent={self.agent_name}"
        )


    def _make_error_handler(
        self, callback_id: str, subscriber_id: str 
    ) -> Callable[[Any], None]:
        def _handle_callback_error(fut: Any) -> None:
            try:
                # This will raise any exception that occurred during callback execution
                fut.result(timeout=10.0) # Increased timeout for callbacks
            except asyncio.TimeoutError:
                logger.error(f'Timeout in event callback {callback_id} for subscriber {subscriber_id} on agent {self.agent_name}')
            except Exception as e:
                logger.error(
                    f'Error in event callback {callback_id} for subscriber {subscriber_id} on agent {self.agent_name}: {str(e)}',
                    exc_info=True # Log full traceback
                )
                # Depending on severity, you might want to re-raise or handle differently
                # For now, just logging. Re-raising might stop the event processing loop.
        return _handle_callback_error

    def filtered_events_by_source(self, source: EventSource) -> Iterable[Event]:
        for event in self.get_events():
            if event.source == source:
                yield event

    def _should_filter_event(
        self,
        event: Event,
        query: str | None = None,
        event_types: tuple[type[Event], ...] | None = None,
        source: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
    ) -> bool:
        """Check if an event should be filtered out based on the given criteria.

        Args:
            event: The event to check
            query: Text to search for in event content
            event_type: Filter by event type classes (e.g., (FileReadAction, ) ).
            source: Filter by event source
            start_date: Filter events after this date (ISO format)
            end_date: Filter events before this date (ISO format)

        Returns:
            bool: True if the event should be filtered out, False if it matches all criteria
        """
        if event_types and not isinstance(event, event_types):
            return True

        if source:
            if event.source is None or event.source.value != source:
                return True

        if start_date and event.timestamp is not None and event.timestamp < start_date:
            return True

        if end_date and event.timestamp is not None and event.timestamp > end_date:
            return True

        # Text search in event content if query provided
        if query:
            event_dict = event_to_dict(event)
            event_str = json.dumps(event_dict).lower()
            if query.lower() not in event_str:
                return True

        return False

    def get_matching_events(
        self,
        query: str | None = None,
        event_types: tuple[type[Event], ...] | None = None,
        source: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        start_id: int = 0,
        limit: int = 100,
        reverse: bool = False,
    ) -> list[Event]:
        """Get matching events from the event stream based on filters.

        Args:
            query: Text to search for in event content
            event_types: Filter by event type classes (e.g., (FileReadAction, ) ).
            source: Filter by event source
            start_date: Filter events after this date (ISO format)
            end_date: Filter events before this date (ISO format)
            start_id: Starting ID in the event stream. Defaults to 0
            limit: Maximum number of events to return. Must be between 1 and 100. Defaults to 100
            reverse: Whether to retrieve events in reverse order. Defaults to False.

        Returns:
            list: List of matching events (as dicts)

        Raises:
            ValueError: If limit is less than 1 or greater than 100
        """
        if not 1 <= limit <= 100:
            raise ValueError('Limit must be between 1 and 100')

        matching_events: list = []

        for event in self.get_events(start_id=start_id, reverse=reverse):
            if self._should_filter_event(
                event, query, event_types, source, start_date, end_date
            ):
                continue

            matching_events.append(event)

            # Stop if we have enough events
            if len(matching_events) >= limit:
                break

        return matching_events