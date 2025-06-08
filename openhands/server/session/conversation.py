import asyncio

from openhands.core.config import AppConfig
from openhands.events.stream import EventStream
from openhands.runtime import get_runtime_cls
from openhands.runtime.base import Runtime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import call_sync_from_async


class Conversation:
    sid: str
    file_store: FileStore
    planner_event_stream: EventStream
    executor_event_stream: EventStream
    runtime: Runtime
    security_analyzer: SecurityAnalyzer | None = None

    def __init__(
        self, sid: str, file_store: FileStore, config: AppConfig, user_id: str | None
    ):
        self.sid = sid
        self.config = config
        self.file_store = file_store
        self.user_id = user_id
        
        # Create streams for both agents
        self.planner_event_stream = EventStream(sid, file_store, user_id, agent_name="PlannerAgent")
        self.executor_event_stream = EventStream(sid, file_store, user_id, agent_name="ExecutorAgent")
        # For compatibility, alias event_stream to the primary stream
        self.event_stream = self.planner_event_stream
        
        if config.security.security_analyzer:
            self.security_analyzer = options.SecurityAnalyzers.get(
                config.security.security_analyzer, SecurityAnalyzer
            )(self.planner_event_stream) # Security analyzer on planner stream

        runtime_cls = get_runtime_cls(self.config.runtime)
        
        # Runtime needs a list of all event streams it should listen to.
        all_streams = [self.planner_event_stream, self.executor_event_stream]
        
        self.runtime = runtime_cls(
            config=config,
            event_streams=all_streams, # Pass all streams
            user_id=self.user_id,            
            sid=self.sid,
            attach_to_existing=True,
            headless_mode=False,
        )

    async def connect(self):
        await self.runtime.connect()

    async def disconnect(self):
        if self.planner_event_stream:
            self.planner_event_stream.close()
        if self.executor_event_stream:
            self.executor_event_stream.close()
        # Ensure runtime.close is called correctly
        # If runtime.close can be synchronous and involves I/O, ensure it is awaited properly if it becomes async
        # or run in an executor if it's blocking sync.
        # Assuming call_sync_from_async is appropriate if runtime.close() is blocking.
        asyncio.create_task(call_sync_from_async(self.runtime.close))