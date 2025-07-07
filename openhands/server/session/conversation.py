"""
Conversation object that owns two EventStreams:
  • planner_event_stream   – “KooderAgent”
  • executor_event_stream  – “ExecutorAgent”

Only the Planner stream is required to boot a Runtime – that keeps the
constructor signature 100 % backward-compatible.  If the chosen Runtime
class provides `add_event_stream()`, we register the Executor stream right
after instantiation.
"""

from __future__ import annotations

import asyncio
from typing import Callable, Awaitable

from openhands.core.config import AppConfig
from openhands.events.stream import EventStream
from openhands.runtime import get_runtime_cls
from openhands.runtime.base import Runtime
from openhands.security import SecurityAnalyzer, options
from openhands.storage.files import FileStore
from openhands.utils.async_utils import call_sync_from_async


class Conversation:
    # --------------------------------------------------------------------- attrs
    sid: str
    user_id: str | None

    file_store: FileStore
    planner_event_stream: EventStream
    executor_event_stream: EventStream
    event_stream: EventStream  # alias → planner stream

    runtime: Runtime
    security_analyzer: SecurityAnalyzer | None = None

    # ---------------------------------------------------------------- init / ctor
    def __init__(
        self,
        sid: str,
        file_store: FileStore,
        config: AppConfig,
        user_id: str | None,
    ):
        self.sid = sid
        self.config = config
        self.file_store = file_store
        self.user_id = user_id

        # 1️⃣ Two separate streams – one per agent
        self.planner_event_stream = EventStream(
            sid, file_store, user_id, agent_name="KooderAgent"
        )
        self.executor_event_stream = EventStream(
            sid, file_store, user_id, agent_name="ExecutorAgent"
        )

        # 2️⃣ Optional security-analyser hooked to the *planner* stream only
        if config.security.security_analyzer:
            analyzer_cls = options.SecurityAnalyzers.get(
                config.security.security_analyzer, SecurityAnalyzer
            )
            self.security_analyzer = analyzer_cls(self.planner_event_stream)

        self.all_streams = [self.planner_event_stream]
        # 3️⃣ Instantiate the Runtime – unchanged constructor signature ✔
        runtime_cls = get_runtime_cls(config.runtime)
        self.runtime = runtime_cls(
            config=config,
            event_streams=self.all_streams,  # ← same as before
            user_id=user_id,
            sid=sid,
            attach_to_existing=True,
            headless_mode=False,
        )

        # 4️⃣ If the Runtime supports multiple streams, register Executor too
        if hasattr(self.runtime, "add_event_stream"):
            # silence static-type checkers
            add_stream: Callable[[EventStream], None] = getattr(
                self.runtime, "add_event_stream"
            )
            add_stream(self.executor_event_stream)

    # ----------------------------------------------------------------- lifecycle
    async def connect(self) -> None:
        """Called by ConversationManager when the websocket attaches."""
        await self.runtime.connect()

    async def disconnect(self) -> None:
        """Graceful teardown triggered by ConversationManager cleanup."""
        # close streams first so they stop writing while the runtime shuts down
        self.planner_event_stream.close()
        self.executor_event_stream.close()

        # Runtime.close() may be sync *or* async depending on the implementation
        maybe_coro: Awaitable | None = self.runtime.close()  # type: ignore[arg-type]
        if asyncio.iscoroutine(maybe_coro):
            await maybe_coro
        else:
            # run blocking .close() in a thread so we don’t block the event loop
            await call_sync_from_async(self.runtime.close)
