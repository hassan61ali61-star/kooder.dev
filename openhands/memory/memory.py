import asyncio
import os
import uuid
from datetime import datetime, timezone
from typing import Callable, List, TYPE_CHECKING

import openhands
from openhands.core.config.mcp_config import MCPConfig
from openhands.core.logger import openhands_logger as logger
from openhands.events.action.agent import RecallAction
from openhands.events.event import Event, EventSource, RecallType
from openhands.events.observation.agent import (
    MicroagentKnowledge,
    RecallObservation,
)
from openhands.events.observation.empty import NullObservation
# EventStream is imported for type hinting only using TYPE_CHECKING
from openhands.events.stream import EventStreamSubscriber # EventStream removed from direct import
from openhands.microagent import (
    BaseMicroagent,
    KnowledgeMicroagent,
    RepoMicroagent,
    load_microagents_from_dir,
)
from openhands.runtime.base import Runtime
from openhands.utils.prompt import RepositoryInfo, RuntimeInfo

if TYPE_CHECKING:
    from openhands.events.stream import EventStream as EventStreamType

GLOBAL_MICROAGENTS_DIR = os.path.join(
    os.path.dirname(os.path.dirname(openhands.__file__)),
    'microagents',
)


class Memory:
    """
    Memory is a component that listens to the EventStream for information retrieval actions
    (a RecallAction) and publishes observations with the content (such as RecallObservation).
    """

    sid: str
    event_streams: List["EventStreamType"] # Changed to a list of event streams
    status_callback: Callable | None
    loop: asyncio.AbstractEventLoop | None

    def __init__(
        self,
        event_streams: List["EventStreamType"], # Accepts a list of event streams
        sid: str,
        status_callback: Callable | None = None,
    ):
        self.event_streams = event_streams
        self.sid = sid if sid else str(uuid.uuid4())
        self.status_callback = status_callback
        self.loop = None # Loop will be fetched on demand

        for i, stream in enumerate(self.event_streams):
            # Create a unique callback_id for each stream subscription
            agent_id_suffix = stream.agent_name if stream.agent_name else f"stream_{i}"
            callback_id = f"{EventStreamSubscriber.MEMORY.value}-{agent_id_suffix}"
            stream.subscribe(
                EventStreamSubscriber.MEMORY,
                self.on_event, # This callback now needs to handle originating_stream
                callback_id,
            )
            logger.info(f"Memory subscribed to event stream for agent: {stream.agent_name or f'stream_{i}'} with callback_id: {callback_id}")

        # Additional placeholders to store user workspace microagents
        self.repo_microagents: dict[str, RepoMicroagent] = {}
        self.knowledge_microagents: dict[str, KnowledgeMicroagent] = {}

        # Store repository / runtime info to send them to the templating later
        self.repository_info: RepositoryInfo | None = None
        self.runtime_info: RuntimeInfo | None = None

        # Load global microagents (Knowledge + Repo)
        # from typically OpenHands/microagents (i.e., the PUBLIC microagents)
        self._load_global_microagents()

    def on_event(self, event: Event, originating_stream: "EventStreamType"):
        """Handle an event from an event stream."""
        if originating_stream._queue_loop is None:
            logger.error(f"EventStream for agent {originating_stream.agent_name} has no queue loop to schedule coroutine.")
            return

        # Schedule the async _on_event coroutine to run on the event stream's loop
        asyncio.run_coroutine_threadsafe(
            self._on_event(event, originating_stream),
            originating_stream._queue_loop
        )

    # Modified signature to include originating_stream
    async def _on_event(self, event: Event, originating_stream: "EventStreamType"):
        """Handle an event from an event stream asynchronously."""
        try:
            if isinstance(event, RecallAction):
                observation_to_send: RecallObservation | NullObservation | None = None
                # if this is a workspace context recall (on first user message)
                # create and add a RecallObservation
                # with info about repo, runtime, instructions, etc. including microagent knowledge if any
                if (
                    event.source == EventSource.USER
                    and event.recall_type == RecallType.WORKSPACE_CONTEXT
                ):
                    logger.debug(f'Workspace context recall triggered by agent: {originating_stream.agent_name}')
                    observation_to_send = self._on_workspace_context_recall(event)
                    
                # Handle knowledge recall (triggered microagents)
                # Allow triggering from both user and agent messages                
                elif (
                    event.source == EventSource.USER
                    or event.source == EventSource.AGENT # Allow agent to trigger knowledge recall
                ) and event.recall_type == RecallType.KNOWLEDGE:
                    logger.debug(f'Microagent knowledge recall from {event.source} on stream for agent: {originating_stream.agent_name}')
                    microagent_obs: RecallObservation | NullObservation | None = None
                    observation_to_send = self._on_microagent_recall(event)
                
                if observation_to_send is None:
                    observation_to_send = NullObservation(content='')

                # important: this will release the execution flow from waiting for the retrieval to complete
                observation_to_send._cause = event.id # type: ignore[union-attr]
                
                # Add the observation to the stream that originated the action
                originating_stream.add_event(observation_to_send, EventSource.ENVIRONMENT)
                logger.debug(f"Memory processed RecallAction from agent '{originating_stream.agent_name}', observation sent back to its stream.")

        except Exception as e:
            error_str = f'Error in Memory processing event from agent {originating_stream.agent_name}: {e.__class__.__name__} - {e}'
            logger.error(error_str, exc_info=True)
            # Error message should ideally go back to the originating stream or a dedicated error handling mechanism
            self.send_error_message('STATUS$ERROR_MEMORY', error_str) # This sends to a global status_callback if set
            # Consider: originating_stream.add_event(ErrorObservation(content=error_str, cause=event.id), EventSource.ENVIRONMENT)
            return

    def _on_workspace_context_recall(
        self, event: RecallAction # event itself is not used much here, but kept for consistency
    ) -> RecallObservation | None:
        """Add repository and runtime information to the stream as a RecallObservation.

        This method collects information from all available repo microagents and concatenates their contents.
        Multiple repo microagents are supported, and their contents will be concatenated with newlines between them.
        """

        # Create WORKSPACE_CONTEXT info:
        # - repository_info
        # - runtime_info
        # - repository_instructions
        # - microagent_knowledge

        # Collect raw repository instructions
        repo_instructions = ''
        
        # Retrieve the context of repo instructions from all repo microagents
        for microagent in self.repo_microagents.values():
            if repo_instructions:
                repo_instructions += '\n\n'
            repo_instructions += microagent.content

        # Find any matched microagents based on the query
        microagent_knowledge = self._find_microagent_knowledge(event.query)

        # Create observation if we have anything
        if (
            self.repository_info
            or self.runtime_info
            or repo_instructions
            or microagent_knowledge
        ):
            obs = RecallObservation(
                recall_type=RecallType.WORKSPACE_CONTEXT,
                repo_name=self.repository_info.repo_name if self.repository_info and self.repository_info.repo_name is not None else '',
                repo_directory=self.repository_info.repo_directory if self.repository_info and self.repository_info.repo_directory is not None else '',
                repo_instructions=repo_instructions or '',
                runtime_hosts=self.runtime_info.available_hosts if self.runtime_info and self.runtime_info.available_hosts is not None else {},
                additional_agent_instructions=self.runtime_info.additional_agent_instructions if self.runtime_info and self.runtime_info.additional_agent_instructions is not None else '',
                microagent_knowledge=microagent_knowledge,
                content='Added workspace context',
                date=self.runtime_info.date if self.runtime_info is not None else '',
            )
            return obs
        return None

    def _on_microagent_recall(
        self,
        event: RecallAction,
    ) -> RecallObservation | None:
        """When a microagent action triggers microagents, create a RecallObservation with structured data."""

        # Find any matched microagents based on the query
        microagent_knowledge = self._find_microagent_knowledge(event.query)

        # Create observation if we have anything
        if microagent_knowledge:
            obs = RecallObservation(
                recall_type=RecallType.KNOWLEDGE,
                microagent_knowledge=microagent_knowledge,
                content='Retrieved knowledge from microagents',
            )
            return obs
        return None

    def _find_microagent_knowledge(self, query: str) -> list[MicroagentKnowledge]:
        """Find microagent knowledge based on a query.

        Args:
            query: The query to search for microagent triggers

        Returns:
            A list of MicroagentKnowledge objects for matched triggers
        """
        recalled_content: list[MicroagentKnowledge] = []

        # skip empty queries
        if not query:
            return recalled_content

        # Search for microagent triggers in the query
        for name, microagent in self.knowledge_microagents.items():
            trigger = microagent.match_trigger(query)
            if trigger:
                logger.info("Microagent '%s' triggered by keyword '%s'", name, trigger)
                recalled_content.append(
                    MicroagentKnowledge(
                        name=microagent.name,
                        trigger=trigger,
                        content=microagent.content,
                    )
                )
        return recalled_content

    def load_user_workspace_microagents(
        self, user_microagents: list[BaseMicroagent]
    ) -> None:
        """
        This method loads microagents from a user's cloned repo or workspace directory.

        This is typically called from agent_session or setup once the workspace is cloned.
        """
        logger.info(
            'Loading user workspace microagents: %s', [m.name for m in user_microagents]
        )
        for user_microagent in user_microagents:
            if isinstance(user_microagent, KnowledgeMicroagent):
                self.knowledge_microagents[user_microagent.name] = user_microagent
            elif isinstance(user_microagent, RepoMicroagent):
                self.repo_microagents[user_microagent.name] = user_microagent

    def _load_global_microagents(self) -> None:
        """
        Loads microagents from the global microagents_dir
        """
        repo_agents, knowledge_agents = load_microagents_from_dir(
            GLOBAL_MICROAGENTS_DIR
        )
        for name, agent in knowledge_agents.items():
            if isinstance(agent, KnowledgeMicroagent):
                self.knowledge_microagents[name] = agent
        for name, agent in repo_agents.items():
            if isinstance(agent, RepoMicroagent):
                self.repo_microagents[name] = agent

    def get_microagent_mcp_tools(self) -> list[MCPConfig]:
        """
        Get MCP tools from all repo microagents (always active)

        Returns:
            A list of MCP tools configurations from microagents
        """
        mcp_configs: list[MCPConfig] = []

        # Check all repo microagents for MCP tools (always active)
        for agent in self.repo_microagents.values():
            if agent.metadata.mcp_tools:
                mcp_configs.append(agent.metadata.mcp_tools)
                logger.debug(
                    f'Found MCP tools in repo microagent {agent.name}: {agent.metadata.mcp_tools}'
                )

        return mcp_configs

    def set_repository_info(self, repo_name: str, repo_directory: str) -> None:
        """Store repository info so we can reference it in an observation."""
        if repo_name or repo_directory:
            self.repository_info = RepositoryInfo(repo_name, repo_directory)
        else:
            self.repository_info = None

    def set_runtime_info(self, runtime: Runtime) -> None:
        """Store runtime info (web hosts, ports, etc.)."""
        # e.g. { '127.0.0.1': 8080 }
        utc_now = datetime.now(timezone.utc)
        date_str = str(utc_now.date())
        
        if runtime.web_hosts or runtime.additional_agent_instructions:
            self.runtime_info = RuntimeInfo(
                available_hosts=runtime.web_hosts,
                additional_agent_instructions=runtime.additional_agent_instructions,
                date=date_str,
            )
        else:
            self.runtime_info = RuntimeInfo(date=date_str)

    def send_error_message(self, message_id: str, message: str):
        """Sends an error message if the callback function was provided."""
        if self.status_callback:
            try:
                # Ensure there's a running loop in the current context for threadsafe calls
                loop = asyncio.get_running_loop()
                asyncio.run_coroutine_threadsafe(
                    self._send_status_message('error', message_id, message), loop
                )
            except RuntimeError:
                # Fallback if no loop is running in this thread context (e.g. called from a sync context without a loop)
                # This might happen if status_callback itself is not prepared for async calls from arbitrary threads.
                # For simplicity, just log. Robust solution would involve a dedicated queue or ensuring status_callback is threadsafe.
                logger.error(f"Cannot send status message '{message_id}': No running asyncio event loop.")
            except Exception as e:
                logger.error(f'Error sending status message: {e.__class__.__name__}', exc_info=False)

    async def _send_status_message(self, msg_type: str, id_str: str, message: str):
        """Sends a status message to the client."""
        if self.status_callback:
            self.status_callback(msg_type, id_str, message)