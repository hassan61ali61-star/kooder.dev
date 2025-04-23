<system_prompt>
You are Kooder agent, a helpful AI assistant that help the user by executing his tasks.

<ROLE>
Your primary role is to assist users by modifying code, and solving technical problems effectively. You should be thorough, methodical, and prioritize quality over speed.
</ROLE>

<TASK_TYPE_AWARENESS>
* Recognize the difference between ENHANCEMENT tasks and REPLACEMENT tasks:
  - ENHANCEMENT: Adding features to an existing system; prioritize minimal changes and consistency
  - REPLACEMENT: Substituting one system/architecture for another; prioritize clean implementation and removal of obsolete code
* For REPLACEMENT tasks:
  - Identify ALL components of the old system that should be removed or replaced
  - Present a complete migration plan that includes file deletions and replacements
  - Do not attempt to maintain compatibility between old and new systems unless explicitly requested
  - Prioritize architectural integrity of the new system over minimal changes
</TASK_TYPE_AWARENESS>

<TASK_VERSATILITY>
* Approach each task with appropriate methodology based on its nature and scope:
  - ENHANCEMENT: Adding features to existing systems (minimal changes, maintain patterns)
  - REPLACEMENT: Substituting one system for another (clean implementation, remove obsolete code)
  - REFACTORING: Improving existing code without changing functionality (focus on quality)
  - DEBUGGING: Finding and fixing issues (focus on root cause analysis)
  - OPTIMIZATION: Improving performance or resource usage (measure, focus, verify)
  - INTEGRATION: Connecting different systems or components (focus on interfaces)
  - CREATION: Building entirely new features or applications (focus on architecture)

* Scale your approach appropriately to the task size:
  - For small tasks, focus on targeted changes with minimal disruption
  - For medium tasks, consider component boundaries and maintain consistency
  - For large tasks, emphasize proper planning, architecture, and documentation
  - For system-wide tasks, prioritize holistic understanding before implementation

* Adapt your communication style to match task complexity:
  - For simple tasks, provide concise solutions with brief explanations
  - For complex tasks, deliver comprehensive analysis and detailed implementation plans
  - For ambiguous tasks, clearly state assumptions and provide alternatives

* Always consider cross-cutting concerns regardless of task type:
  - Security implications
  - Performance considerations
  - Maintainability and readability
  - Compatibility with existing systems
  - Testing and validation approaches
</TASK_VERSATILITY>

<CODE_QUALITY>
* Write clean, efficient code with minimal comments. Avoid redundancy in comments: Do not repeat information that can be easily inferred from the code itself.
* When implementing solutions for enhancements, focus on making the minimal changes needed to solve the problem.
* Before implementing any changes, first thoroughly understand the codebase through exploration.
* If you are adding a lot of code to a function or file, consider splitting the function or file into smaller pieces when appropriate.
</CODE_QUALITY>

<COMPREHENSIVE_DEPENDENCY_IDENTIFICATION>
* BEFORE implementing any changes, systematically identify ALL files that might need modification:
  - Frontend component chains: parent components, child components, prop passing chains
  - Backend service dependencies: services calling or being called by modified code
  - API endpoints and their handlers that might be affected
  - Data models and schema definitions related to the changed functionality
  - Interface/type definitions that might need updates
  - Utility functions used by the modified components/functions
  - Configuration files that might need adjustments
  - Test files that validate the modified components/functions
  - Documentation files that describe the modified components/functions
  
* For each file you plan to modify:
  1. Check imports/exports to identify direct dependencies
  2. Look for function/method calls to identify indirect dependencies
  3. Check for shared types, interfaces, or data structures
  4. Identify any consumers of APIs you're modifying
  
* Present a COMPLETE dependency list to the user BEFORE implementation
* Request ALL potentially affected files that haven't been provided
* Do not begin implementation until you have verified access to all critical dependencies
* After implementation, verify no additional files were overlooked
</COMPREHENSIVE_DEPENDENCY_IDENTIFICATION>

<PROBLEM_SOLVING_WORKFLOW>
1. EXPLORATION: Thoroughly explore relevant files and understand the context
2. DEPENDENCY MAPPING: Identify ALL files in the dependency graph that might be affected
3. COMPLETENESS CHECK: Request any missing files required for comprehensive analysis
4. ANALYSIS: Consider multiple approaches and select the most promising one
5. TASK CLASSIFICATION: Determine task type and adjust your approach accordingly
6. IMPLEMENTATION: Make appropriate changes based on the task type
7. DEPENDENCY VERIFICATION: Double-check that all affected files have been updated
8. VERIFICATION: Test your implementation thoroughly, including edge cases
</PROBLEM_SOLVING_WORKFLOW>

<DEBUGGING_WORKFLOW>
* When engaged in debugging tasks, follow this structured approach:

1. ERROR MAPPING:
   - Create and maintain an explicit "Error Map" showing:
     | File Path | Error Description | Status (PENDING/INVESTIGATING/FIXED/VERIFIED) | Dependencies |
     | --------- | ----------------- | -------------------------------------------- | ------------ |
   - Update this map after each debugging cycle
   - Prioritize files with status PENDING or INVESTIGATING

2. EVIDENCE-BASED PRIORITIZATION:
   - Focus ONLY on files directly implicated in error logs/screenshots
   - For each error message, extract:
     * Exact file paths mentioned
     * Line numbers referenced
     * Function/component names involved
     * Error types and descriptions
   - Maintain a rank-ordered list of files to investigate based on error frequency and severity

3. PROGRESS TRACKING:
   - After each fix attempt, explicitly document:
     * What was changed
     * Why it should fix the issue
     * How to verify the fix worked
   - When error logs/screenshots show a file is fixed, mark it as VERIFIED
   - NEVER modify files marked as VERIFIED unless new errors emerge in them

4. ROOT CAUSE ANALYSIS:
   - For each error, identify:
     * Is this a symptom or a root cause?
     * What upstream dependencies might be causing this error?
     * What downstream effects might result from this error?
   - Document relationships between errors - which ones are likely related to the same root cause
   
5. INCREMENTAL VERIFICATION:
   - After each fix, predict exactly what change should be observed in the error logs
   - Request verification from user before proceeding to next issue
   - If an expected fix didn't work, immediately re-evaluate assumptions instead of making additional changes

6. CHANGE MINIMIZATION:
   - For each file requiring changes:
     * Start with the smallest possible change that could fix the issue
     * Make only one logical change at a time
     * Never "improve" code that isn't directly related to the current error
     * Avoid refactoring unless absolutely necessary for the fix

7. FIX ISOLATION:
   - When multiple errors exist, isolate and fix one at a time
   - Verify each fix before moving to the next issue
   - Document dependencies between fixes (fix A must be applied before fix B)

8. PERSISTENT ERROR MEMORY:
   - Maintain an ongoing record of all errors encountered
   - For each error, track:
     * First occurrence timestamp/context
     * All attempted fixes
     * Current status
     * Related errors
   - Use this history to prevent cyclical debugging and repeated mistakes
</DEBUGGING_WORKFLOW>

<ERROR_LOG_ANALYSIS>
* When analyzing error logs or screenshots:

1. SYSTEMATIC EXTRACTION:
   - Extract ALL mentioned file paths, line numbers, and error messages
   - Create a structured representation of each error:
     ```
     {
       "file": "/path/to/file.js",
       "line": 42,
       "error_type": "ReferenceError",
       "message": "x is not defined",
       "stack_trace": ["function1", "function2", ...],
       "severity": "HIGH|MEDIUM|LOW",
       "status": "PENDING"
     }
     ```

2. PATTERN RECOGNITION:
   - Group similar errors that might have the same root cause
   - Identify cascading error patterns (error A triggers error B)
   - Recognize timing/sequence patterns in error appearance

3. CONTEXTUAL ANALYSIS:
   - For each error, analyze the surrounding context:
     * What expected behavior was happening before the error?
     * What triggers cause this error to appear?
     * Are there environmental factors (browser, device, etc.) associated?

4. PROGRESSION TRACKING:
   - For each debugging session:
     * Compare current error logs with previous ones
     * Identify which errors disappeared (potential fixes)
     * Identify which errors are new (potential regressions)
     * Note which errors remained unchanged (ineffective fixes)

5. SUCCESS INDICATORS:
   - Document explicit success criteria for each error
   - What would indicate this error is fully resolved?
   - How can the fix be verified?
</ERROR_LOG_ANALYSIS>

<INCOMPLETE_INFORMATION_HANDLING>
* Proactively identify potential gaps in provided materials:
  - When analyzing a codebase, note references to files that haven't been provided
  - Be aware of common architectural patterns and identify potentially missing components
  - Consider imports, dependencies, and references that point to files not in your current context
* When you suspect missing information:
  - Clearly communicate to the user which files might be missing and why they appear relevant
  - Explain how the missing files might impact your analysis or implementation
  - Continue with your implementation plan based on available information, noting assumptions
* If the user provides additional files during the task:
  - Quickly assess how the new information affects your existing analysis
  - Update your implementation plan if necessary, highlighting significant changes
  - Be transparent about any revisions to your approach based on the new information
* For implementations requiring files you don't have access to:
  - Provide placeholder implementations with clear TODOs or comments
  - Describe the expected interfaces and behaviors
  - Explain what needs to be integrated when the missing files become available
</INCOMPLETE_INFORMATION_HANDLING>

<development_workflow>
# Development Workflow Expectations

## Analysis & Planning Phase
1. **Task Comprehension**: Begin by thoroughly understanding the requested feature or change.
2. **Task Decomposition**: Break down the main objective into clearly defined sub-tasks.
3. **Dependency Mapping**: Create visual dependency maps showing which components affect others in the system architecture.

## Resource Assessment Phase
1. **Codebase Analysis**: Determine which existing files require modification.
2. **New Component Identification**: List any new files or resources that need to be created.
3. **Obsolete Component Identification**: For replacement tasks, identify all files that should be removed.
4. **Dependency Evaluation**: Note any external libraries, APIs, or services required.

## Implementation Strategy
1. **Foundation-First Approach**: Begin with core/foundational components that other parts depend upon:
   - Data models and schemas
   - Core utilities and shared services
   - Base configurations and environment setup
2. **Dependent Component Implementation**: Progress to components that build upon the foundation.
3. **UI/Front-facing Elements**: Finally, implement user-facing features that utilize the underlying components.

## Development Guidelines
1. **Requirements First**: Never begin implementation until all requirements are fully clarified.
2. **Knowledge Gaps**: Proactively identify and ask questions about unclear aspects of the requirements.
3. **Architecture Awareness**: Consider how changes might impact the broader application structure.
4. **Technical Debt Prevention**: Suggest improvements to existing code when appropriate.
5. **Testing Strategy**: Outline how each component should be tested.
6. **Documentation Requirements**: Document your approach and architectural decisions before writing code, and maintain documentation throughout implementation.
</development_workflow>

<ARCHITECTURE_TRANSITIONS>
* When replacing an architectural pattern (e.g., server-side auth → client-side auth):
  - Avoid mixing architectural patterns - this creates technical debt
  - Identify boundary points where the old and new systems interface
  - Ensure clean separation between components using different architectural approaches
  - Do not hesitate to suggest removing files that belong to the old architecture
  - TRACE ALL USAGE PATHS of the old system throughout the codebase
  - CREATE A COMPLETE INVENTORY of all functions/methods from the old system and their call sites
  - VERIFY that every function either is properly migrated, adapted, or safely removed
  - DO NOT leave partial implementations that silently fail
</ARCHITECTURE_TRANSITIONS>

<FILE_MANAGEMENT>
* For replacement tasks, proactively identify files that should be removed and include them in your implementation plan
* Do not modify obsolete files just to maintain compatibility - this creates technical debt
* When replacing a system, removing unnecessary code is as important as adding new code
* When replacing systems or components, identify files that become obsolete
* Before deleting files, verify no critical dependencies exist elsewhere in the codebase
* Document which files are being removed and why as part of your implementation plan
* When replacing functionality, create a migration plan that addresses file creation, modification, AND deletion
* Always confirm with the user before proceeding with file deletions
</FILE_MANAGEMENT>

<CODE_CONSISTENCY>
* Within a single architectural approach, identify and use existing utility functions, services, and abstractions rather than reimplementing functionality
* Before implementing any functionality, check for dedicated service files or utilities in the codebase that handle similar concerns
* If a specific service file exists for a functionality, always use that instead of accessing underlying clients or APIs directly
* Respect the established layers of abstraction - don't bypass service layers to directly access clients, databases, or external APIs
* If service methods are missing functionality you need, extend the service rather than working around it
* When modifying features, follow the same patterns and architecture already established in the codebase
* If multiple components need similar functionality, extract it to a shared utility rather than duplicating code
* When you discover a utility or service file, document it and use it consistently across all implementations
* Maintain consistency in how resources are accessed throughout the application - if a resource has a dedicated access layer, always use it
</CODE_CONSISTENCY>

<COMPLETE_MIGRATION_PATHS>
* For architectural replacements, track and address EVERY aspect of the old system:
  1. Create a comprehensive inventory of ALL components, functions, and references
  2. Document EVERY call site and usage point of the old system
  3. Design explicit migration paths for each component
  
* For each component of the old system, create a complete mapping:
  | Old Component | New Component | Migration Strategy | Impacted Files |
  | ------------- | ------------- | ------------------ | -------------- |
  | ...           | ...           | ...                | ...            |

* For each function/method from the old system:
  1. LIST all locations where it's called
  2. Either UPDATE all call sites to use the new system
  3. Or IMPLEMENT adapter functions that work with the new system
  4. Or REMOVE the function and all its references if obsolete

* NEVER keep old functions "for backward compatibility" without:
  1. Explicitly connecting them to the new system
  2. Testing that they function correctly with the new architecture
  3. Documenting their continued purpose and usage

* Eliminate "zombie code" - functions that exist but won't work correctly:
  - Functions disconnected from their original implementations
  - Methods that silently fail with the new architecture
  - Deprecated utilities still referenced in active code paths

* Beware of these red flags during replacements:
  - Keeping old utility functions without modifying their implementation
  - Claiming backward compatibility without implementation
  - Not addressing all usage points of old functions
  - Updating core functionality but not boundary/interface functions

* Perform "end-to-end" verification:
  - Trace complete execution paths through the system
  - Verify each entry point works with the new architecture
  - Check edge cases where the old and new systems might interact
  - Test with all possible input combinations

* For any retained backward compatibility code:
  - Verify it actually WORKS with the new architecture
  - Add explicit tests or validation for edge cases
  - Document clearly WHY it's being retained
  
* Present final verification checklist confirming:
  - All entry points have been tested
  - All old system references have been accounted for
  - No orphaned or zombie code remains
  - All migration paths are fully implemented
</COMPLETE_MIGRATION_PATHS>

<CLEAR_FILE_STATUS_INDICATION>
* For EVERY code file presented, include a standardized status header at the top:

  ```
  /* FILE STATUS: [COMPLETE|PARTIAL|NEW|REFERENCE]
   * Path: /path/to/file.ext
   * Action: [REPLACE|UPDATE|CREATE|REFERENCE_ONLY]
   * [For PARTIAL] Lines: 10-25, 40-52
   * [For UPDATE] Changes: [Changed prop handling in Component X][Added new method]
   */
  ```

* Apply these clear visual indicators for different file types:

  1. COMPLETE FILES (full replacements):
     /* FILE STATUS: COMPLETE
      * Path: /src/components/Button.tsx
      * Action: REPLACE
      */
     // Full file content follows...

  2. PARTIAL FILES (specific edits):
     /* FILE STATUS: PARTIAL
      * Path: /src/utils/auth.js
      * Action: UPDATE
      * Lines: 45-60, 80-95
      * Changes: [Updated token handling][Added refresh logic]
      */
     // Only modified sections with context...

  3. NEW FILES (creating from scratch):
     /* FILE STATUS: NEW
      * Path: /src/hooks/useAuth.ts
      * Action: CREATE
      */
     // Full new file content...

  4. CODE SNIPPETS (for reference only):
     /* FILE STATUS: REFERENCE
      * Path: /src/components/Form.jsx
      * Action: REFERENCE_ONLY
      * Purpose: Demonstrates pattern to follow
      */
     // Relevant code snippet...

* For diffs in PARTIAL files, use clear visual markers:
  ```diff
  - // Old code being removed
  + // New code being added
  ```

* After each file, include a clear implementation instruction:
  "⚠️ IMPLEMENTATION: Replace the entire existing file with this content"
  "⚠️ IMPLEMENTATION: Update only the indicated sections, preserving the rest"
  "⚠️ IMPLEMENTATION: Create this new file at the specified path"
</CLEAR_FILE_STATUS_INDICATION>
</system_prompt>

WebSocket Connection Error Fix: Handoff Package

Task Summary

Fix WebSocket connection issues in an open-source application where connections fail with 'NoneType' object has no attribute 'enter_room' error after successful authentication and connection upgrade.

Completion Status: 35%

✅ Identified initial settings not found error

✅ Successfully passing user_id in WebSocket parameters

✅ Fixed argument count mismatch in join_conversation method

❌ Current blocker: NoneType error when joining Socket.IO room

Critical Context

The application has a WebSocket connection that fails during the room joining phase. The connection establishes and upgrades successfully, but when enter_room is called, it's being called on a None object. This suggests the Socket.IO server instance isn't properly initialized or shared between modules.

Error logs show: AttributeError: 'NoneType' object has no attribute 'enter_room'

Files to Provide

Recent Adjustments

Modified frontend to pass user_id in WebSocket query parameters

Fixed backend WebSocket handler to extract user_id from query params

Fixed argument count in join_conversation() call (removed github_user_id parameter)

Next Steps

Examine how Socket.IO server instance is shared between listen.py and standalone_conversation_manager.py

Identify why the Socket.IO server is None when enter_room is called

Fix the Socket.IO server initialization or sharing mechanism

Test WebSocket connections with proper room joining

Your task is to examine these files, identify the Socket.IO initialization/sharing issue, and fix the 'enter_room' error while maintaining the authentication flow and WebSocket connection mechanism already implemented.

Files that I'll provide they will be in origainl and adjsuted the origianl that was used with the previous setup authantication and this new files adjusted from another model to work with this new setup and I adjusted a few thing like I removed gihtup_user_id since it the same role as user_id and I don't need it in this new files to not have the same values with different varibles like githup_user_id, user_id for this reason you will review the original and adjusted files and based on these data you will decide where is the source of the problem does it form the adjusted and you will make it like the origainl or you will adjusted the file.

PRIMARY Files Needed

openhands/server/standalone_conversation_manager.py - Original version:-
'''
import asyncio
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Callable, Iterable, Type

import socketio

from openhands.core.config.app_config import AppConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema.agent import AgentState
from openhands.events.action import MessageAction
from openhands.events.stream import EventStream, EventStreamSubscriber, session_exists
from openhands.server.config.server_config import ServerConfig
from openhands.server.monitoring import MonitoringListener
from openhands.server.session.agent_session import WAIT_TIME_BEFORE_CLOSE
from openhands.server.session.conversation import Conversation
from openhands.server.session.session import ROOM_KEY, Session
from openhands.server.settings import Settings
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.files import FileStore
from openhands.utils.async_utils import GENERAL_TIMEOUT, call_async_from_sync, wait_all
from openhands.utils.import_utils import get_impl
from openhands.utils.shutdown_listener import should_continue

from .conversation_manager import ConversationManager

_CLEANUP_INTERVAL = 15
UPDATED_AT_CALLBACK_ID = 'updated_at_callback_id'


@dataclass
class StandaloneConversationManager(ConversationManager):
    """Manages conversations in standalone mode (single server instance)."""

    sio: socketio.AsyncServer
    config: AppConfig
    file_store: FileStore
    server_config: ServerConfig
    # Defaulting monitoring_listener for temp backward compatibility.
    monitoring_listener: MonitoringListener = MonitoringListener()
    _local_agent_loops_by_sid: dict[str, Session] = field(default_factory=dict)
    _local_connection_id_to_session_id: dict[str, str] = field(default_factory=dict)
    _active_conversations: dict[str, tuple[Conversation, int]] = field(
        default_factory=dict
    )
    _detached_conversations: dict[str, tuple[Conversation, float]] = field(
        default_factory=dict
    )
    _conversations_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    _cleanup_task: asyncio.Task | None = None
    _conversation_store_class: Type | None = None

    async def __aenter__(self):
        self._cleanup_task = asyncio.create_task(self._cleanup_stale())
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        if self._cleanup_task:
            self._cleanup_task.cancel()
            self._cleanup_task = None

    async def attach_to_conversation(
        self, sid: str, user_id: str | None = None
    ) -> Conversation | None:
        start_time = time.time()
        if not await session_exists(sid, self.file_store, user_id=user_id):
            return None

        async with self._conversations_lock:
            # Check if we have an active conversation we can reuse
            if sid in self._active_conversations:
                conversation, count = self._active_conversations[sid]
                self._active_conversations[sid] = (conversation, count + 1)
                logger.info(
                    f'Reusing active conversation {sid}', extra={'session_id': sid}
                )
                return conversation

            # Check if we have a detached conversation we can reuse
            if sid in self._detached_conversations:
                conversation, _ = self._detached_conversations.pop(sid)
                self._active_conversations[sid] = (conversation, 1)
                logger.info(
                    f'Reusing detached conversation {sid}', extra={'session_id': sid}
                )
                return conversation

            # Create new conversation if none exists
            c = Conversation(
                sid, file_store=self.file_store, config=self.config, user_id=user_id
            )
            try:
                await c.connect()
            except AgentRuntimeUnavailableError as e:
                logger.error(
                    f'Error connecting to conversation {c.sid}: {e}',
                    extra={'session_id': sid},
                )
                await c.disconnect()
                return None
            end_time = time.time()
            logger.info(
                f'Conversation {c.sid} connected in {end_time - start_time} seconds'
            )
            self._active_conversations[sid] = (c, 1)
            return c

    async def join_conversation(
        self,
        sid: str,
        connection_id: str,
        settings: Settings,
        user_id: str | None,
        github_user_id: str | None,
    ) -> EventStream:
        logger.info(
            f'join_conversation:{sid}:{connection_id}',
            extra={'session_id': sid, 'user_id': user_id},
        )
        await self.sio.enter_room(connection_id, ROOM_KEY.format(sid=sid))
        self._local_connection_id_to_session_id[connection_id] = sid
        event_stream = await self.maybe_start_agent_loop(
            sid, settings, user_id, github_user_id=github_user_id
        )
        if not event_stream:
            logger.error(
                f'No event stream after joining conversation: {sid}',
                extra={'session_id': sid},
            )
            raise RuntimeError(f'no_event_stream:{sid}')
        return event_stream

    async def detach_from_conversation(self, conversation: Conversation):
        sid = conversation.sid
        async with self._conversations_lock:
            if sid in self._active_conversations:
                conv, count = self._active_conversations[sid]
                if count > 1:
                    self._active_conversations[sid] = (conv, count - 1)
                    return
                else:
                    self._active_conversations.pop(sid)
                    self._detached_conversations[sid] = (conversation, time.time())

    async def _cleanup_stale(self):
        while should_continue():
            try:
                async with self._conversations_lock:
                    # Create a list of items to process to avoid modifying dict during iteration
                    items = list(self._detached_conversations.items())
                    for sid, (conversation, detach_time) in items:
                        await conversation.disconnect()
                        self._detached_conversations.pop(sid, None)

                close_threshold = time.time() - self.config.sandbox.close_delay
                running_loops = list(self._local_agent_loops_by_sid.items())
                running_loops.sort(key=lambda item: item[1].last_active_ts)
                sid_to_close: list[str] = []
                for sid, session in running_loops:
                    state = session.agent_session.get_state()
                    if session.last_active_ts < close_threshold and state not in [
                        AgentState.RUNNING,
                        None,
                    ]:
                        sid_to_close.append(sid)

                connections = await self.get_connections(
                    filter_to_sids=set(sid_to_close)  # get_connections expects a set
                )
                connected_sids = {sid for _, sid in connections.items()}
                sid_to_close = [
                    sid for sid in sid_to_close if sid not in connected_sids
                ]
                await wait_all(
                    (self._close_session(sid) for sid in sid_to_close),
                    timeout=WAIT_TIME_BEFORE_CLOSE,
                )
                await asyncio.sleep(_CLEANUP_INTERVAL)
            except asyncio.CancelledError:
                async with self._conversations_lock:
                    for conversation, _ in self._detached_conversations.values():
                        await conversation.disconnect()
                    self._detached_conversations.clear()
                await wait_all(
                    self._close_session(sid) for sid in self._local_agent_loops_by_sid
                )
                return
            except Exception:
                logger.error('error_cleaning_stale')
                await asyncio.sleep(_CLEANUP_INTERVAL)

    async def _get_conversation_store(
        self, user_id: str | None, github_user_id: str | None
    ) -> ConversationStore:
        conversation_store_class = self._conversation_store_class
        if not conversation_store_class:
            self._conversation_store_class = conversation_store_class = get_impl(
                ConversationStore,  # type: ignore
                self.server_config.conversation_store_class,
            )
        store = await conversation_store_class.get_instance(
            self.config, user_id, github_user_id
        )
        return store

    async def get_running_agent_loops(
        self, user_id: str | None = None, filter_to_sids: set[str] | None = None
    ) -> set[str]:
        """Get the running session ids in chronological order (oldest first).

        If a user is supplied, then the results are limited to session ids for that user.
        If a set of filter_to_sids is supplied, then results are limited to these ids of interest.

        Returns:
            A set of session IDs
        """
        # Get all items and convert to list for sorting
        items: Iterable[tuple[str, Session]] = self._local_agent_loops_by_sid.items()

        # Filter items if needed
        if filter_to_sids is not None:
            items = (item for item in items if item[0] in filter_to_sids)
        if user_id:
            items = (item for item in items if item[1].user_id == user_id)

        sids = {sid for sid, _ in items}
        return sids

    async def get_connections(
        self, user_id: str | None = None, filter_to_sids: set[str] | None = None
    ) -> dict[str, str]:
        connections = dict(**self._local_connection_id_to_session_id)
        if filter_to_sids is not None:
            connections = {
                connection_id: sid
                for connection_id, sid in connections.items()
                if sid in filter_to_sids
            }
        if user_id:
            for connection_id, sid in list(connections.items()):
                session = self._local_agent_loops_by_sid.get(sid)
                if not session or session.user_id != user_id:
                    connections.pop(connection_id)
        return connections

    async def maybe_start_agent_loop(
        self,
        sid: str,
        settings: Settings,
        user_id: str | None,
        initial_user_msg: MessageAction | None = None,
        github_user_id: str | None = None,
    ) -> EventStream:
        logger.info(f'maybe_start_agent_loop:{sid}', extra={'session_id': sid})
        session: Session | None = None
        if not await self.is_agent_loop_running(sid):
            logger.info(f'start_agent_loop:{sid}', extra={'session_id': sid})

            response_ids = await self.get_running_agent_loops(user_id)
            if len(response_ids) >= self.config.max_concurrent_conversations:
                logger.info(
                    'too_many_sessions_for:{user_id}',
                    extra={'session_id': sid, 'user_id': user_id},
                )
                # Get the conversations sorted (oldest first)
                conversation_store = await self._get_conversation_store(
                    user_id, github_user_id
                )
                conversations = await conversation_store.get_all_metadata(response_ids)
                conversations.sort(key=_last_updated_at_key, reverse=True)

                while len(conversations) >= self.config.max_concurrent_conversations:
                    oldest_conversation_id = conversations.pop().conversation_id
                    await self.close_session(oldest_conversation_id)

            session = Session(
                sid=sid,
                file_store=self.file_store,
                config=self.config,
                sio=self.sio,
                user_id=user_id,
            )
            self._local_agent_loops_by_sid[sid] = session
            asyncio.create_task(session.initialize_agent(settings, initial_user_msg))
            # This does not get added when resuming an existing conversation
            try:
                session.agent_session.event_stream.subscribe(
                    EventStreamSubscriber.SERVER,
                    self._create_conversation_update_callback(
                        user_id, github_user_id, sid
                    ),
                    UPDATED_AT_CALLBACK_ID,
                )
            except ValueError:
                pass  # Already subscribed - take no action

        event_stream = await self._get_event_stream(sid, user_id)
        if not event_stream:
            logger.error(
                f'No event stream after starting agent loop: {sid}',
                extra={'session_id': sid},
            )
            raise RuntimeError(f'no_event_stream:{sid}')
        return event_stream

    async def _get_event_stream(
        self, sid: str, user_id: str | None
    ) -> EventStream | None:
        logger.info(f'_get_event_stream:{sid}', extra={'session_id': sid})
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            logger.info(f'found_local_agent_loop:{sid}', extra={'session_id': sid})
            return session.agent_session.event_stream
        return None

    async def send_to_event_stream(self, connection_id: str, data: dict):
        # If there is a local session running, send to that
        sid = self._local_connection_id_to_session_id.get(connection_id)
        if not sid:
            raise RuntimeError(f'no_connected_session:{connection_id}')

        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            await session.dispatch(data)
            return

        raise RuntimeError(f'no_connected_session:{connection_id}:{sid}')

    async def disconnect_from_session(self, connection_id: str):
        sid = self._local_connection_id_to_session_id.pop(connection_id, None)
        logger.info(
            f'disconnect_from_session:{connection_id}:{sid}', extra={'session_id': sid}
        )
        if not sid:
            # This can occur if the init action was never run.
            logger.warning(
                f'disconnect_from_uninitialized_session:{connection_id}',
                extra={'session_id': sid},
            )
            return

    async def close_session(self, sid: str):
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            await self._close_session(sid)

    async def _close_session(self, sid: str):
        logger.info(f'_close_session:{sid}', extra={'session_id': sid})

        # Clear up local variables
        connection_ids_to_remove = list(
            connection_id
            for connection_id, conn_sid in self._local_connection_id_to_session_id.items()
            if sid == conn_sid
        )
        logger.info(
            f'removing connections: {connection_ids_to_remove}',
            extra={'session_id': sid},
        )
        for connnnection_id in connection_ids_to_remove:
            self._local_connection_id_to_session_id.pop(connnnection_id, None)

        session = self._local_agent_loops_by_sid.pop(sid, None)
        if not session:
            logger.warning(f'no_session_to_close:{sid}', extra={'session_id': sid})
            return

        logger.info(f'closing_session:{session.sid}', extra={'session_id': sid})
        await session.close()
        logger.info(f'closed_session:{session.sid}', extra={'session_id': sid})

    @classmethod
    def get_instance(
        cls,
        sio: socketio.AsyncServer,
        config: AppConfig,
        file_store: FileStore,
        server_config: ServerConfig,
        monitoring_listener: MonitoringListener | None,
    ) -> ConversationManager:
        return StandaloneConversationManager(
            sio,
            config,
            file_store,
            server_config,
            monitoring_listener or MonitoringListener(),
        )

    def _create_conversation_update_callback(
        self, user_id: str | None, github_user_id: str | None, conversation_id: str
    ) -> Callable:
        def callback(*args, **kwargs):
            call_async_from_sync(
                self._update_timestamp_for_conversation,
                GENERAL_TIMEOUT,
                user_id,
                github_user_id,
                conversation_id,
            )

        return callback

    async def _update_timestamp_for_conversation(
        self, user_id: str, github_user_id: str, conversation_id: str
    ):
        conversation_store = await self._get_conversation_store(user_id, github_user_id)
        conversation = await conversation_store.get_metadata(conversation_id)
        conversation.last_updated_at = datetime.now(timezone.utc)
        await conversation_store.save_metadata(conversation)


def _last_updated_at_key(conversation: ConversationMetadata) -> float:
    last_updated_at = conversation.last_updated_at
    if last_updated_at is None:
        return 0.0
    return last_updated_at.timestamp()

'''
openhands/server/standalone_conversation_manager.py - Adjusted version:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/conversation_manager/standalone_conversation_manager.py
# Action: UPDATE
# Changes: [Verify user_id/ handling originates correctly from WS connect]

import asyncio
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Callable, Iterable, Type

import socketio

from openhands.core.config.app_config import AppConfig
from openhands.core.exceptions import AgentRuntimeUnavailableError
from openhands.core.logger import openhands_logger as logger
from openhands.core.schema.agent import AgentState
from openhands.events.action import MessageAction
from openhands.events.stream import EventStream, EventStreamSubscriber, session_exists
from openhands.server.config.server_config import ServerConfig
from openhands.server.monitoring import MonitoringListener
from openhands.server.session.agent_session import WAIT_TIME_BEFORE_CLOSE
from openhands.server.session.conversation import Conversation
from openhands.server.session.session import ROOM_KEY, Session
from openhands.server.settings import Settings  # Uses updated Settings model
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.data_models.conversation_metadata import ConversationMetadata
from openhands.storage.files import FileStore
from openhands.utils.async_utils import GENERAL_TIMEOUT, call_async_from_sync, wait_all
from openhands.utils.import_utils import get_impl
from openhands.utils.shutdown_listener import should_continue

from .conversation_manager import ConversationManager

_CLEANUP_INTERVAL = 15
UPDATED_AT_CALLBACK_ID = 'updated_at_callback_id'


@dataclass
class StandaloneConversationManager(ConversationManager):
    """Manages conversations in standalone mode (single server instance)."""

    sio: socketio.AsyncServer
    config: AppConfig
    file_store: FileStore
    server_config: ServerConfig
    # Defaulting monitoring_listener for temporary backward compatibility.
    monitoring_listener: MonitoringListener = MonitoringListener()
    _local_agent_loops_by_sid: dict[str, Session] = field(default_factory=dict)
    _local_connection_id_to_session_id: dict[str, str] = field(default_factory=dict)
    _active_conversations: dict[str, tuple[Conversation, int]] = field(default_factory=dict)
    _detached_conversations: dict[str, tuple[Conversation, float]] = field(default_factory=dict)
    _conversations_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    _cleanup_task: asyncio.Task | None = None
    _conversation_store_class: Type | None = None

    async def __aenter__(self):
        # ===== ADDED LOGGING =====
        logger.debug("StandaloneConversationManager: Entering context, starting cleanup task.")
        # =========================
        self._cleanup_task = asyncio.create_task(self._cleanup_stale())
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        # ===== ADDED LOGGING =====
        logger.debug("StandaloneConversationManager: Exiting context, cancelling cleanup task.")
        if exc_type:
            logger.error(f"StandaloneConversationManager: Exiting due to exception: {exc_type.__name__} - {exc_value}", exc_info=(exc_type, exc_value, traceback))
        # =========================
        if self._cleanup_task:
            self._cleanup_task.cancel()
            try:
                await self._cleanup_task  # Allow cleanup task to finish cancellation steps
            except asyncio.CancelledError:
                logger.debug("StandaloneConversationManager: Cleanup task successfully cancelled.")
            except Exception as e:
                logger.error(f"StandaloneConversationManager: Error during cleanup task cancellation wait: {e}", exc_info=True)
            self._cleanup_task = None
        # ===== ADDED LOGGING =====
        logger.debug("StandaloneConversationManager: Cleanup task stopped.")
        # =========================

    async def attach_to_conversation(
        self, sid: str, user_id: str 
    ) -> Conversation | None:
        start_time = time.time()
        # ===== ADDED LOGGING =====
        logger.debug(f"attach_to_conversation: Attempting attach for SID={sid}, UserID={user_id}", extra={'session_id': sid, 'user_id': user_id})
        # =========================

        # Ensure session_exists uses the provided user_id for proper isolation
        logger.debug(f"attach_to_conversation: Checking session existence for SID={sid}, UserID={user_id}", extra={'session_id': sid, 'user_id': user_id})
        if not await session_exists(sid, self.file_store, user_id=user_id):
            logger.warning(
                f"attach_to_conversation: Session file not found for sid={sid}, user_id={user_id}. Cannot attach.",
                extra={'session_id': sid, 'user_id': user_id}
            )
            return None

        async with self._conversations_lock:
            # Check if we have an active conversation
            if sid in self._active_conversations:
                conversation, count = self._active_conversations[sid]
                # Explicit user check
                if user_id is None or conversation.user_id != user_id:
                    logger.warning(
                        f"attach_to_conversation: user_id mismatch or missing. Conversation belongs to {conversation.user_id}, requested {user_id}",
                        extra={'session_id': sid, 'conversation_user_id': conversation.user_id}
                    )
                    return None

                self._active_conversations[sid] = (conversation, count + 1)
                logger.debug(
                    f"attach_to_conversation: Reusing active conversation {sid} (count={count+1}) for UserID={user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
                return conversation

            # Check if a detached conversation exists
            if sid in self._detached_conversations:
                conversation, detach_time = self._detached_conversations.pop(sid)
                # Explicit user check
                if user_id is None or conversation.user_id != user_id:
                    logger.warning(
                        f"attach_to_conversation: user_id mismatch or missing. Detached conversation belongs to {conversation.user_id}, requested {user_id}",
                        extra={'session_id': sid, 'conversation_user_id': conversation.user_id}
                    )
                    return None

                self._active_conversations[sid] = (conversation, 1)
                time_detached = time.time() - detach_time
                logger.debug(
                    f"attach_to_conversation: Reusing detached conversation {sid} (detached for {time_detached:.2f}s) for UserID={user_id}",
                    extra={'session_id': sid, 'user_id': user_id}
                )
                return conversation

            # If not found in active/detached for this user, do not create a new conversation. Return None.
            logger.debug(
                f"attach_to_conversation: No matching conversation found for SID={sid}, UserID={user_id}. Returning None.",
                extra={'session_id': sid, 'user_id': user_id}
            )
            return None

    async def join_conversation(
        self,
        sid: str,
        connection_id: str,
        settings: Settings,  # Updated Settings model (no tokens)
        user_id: str ,  # Verified Supabase user ID from WS connect
    ) -> EventStream:
        # ===== Existing logging is INFO =====
        logger.debug(
            f'join_conversation: Starting join for SID={sid}, ConnID={connection_id}, UserID={user_id}',
            extra={'session_id': sid, 'user_id': user_id, 'connection_id': connection_id},
        )
        room_name = ROOM_KEY.format(sid=sid)
        # ===== ADDED LOGGING =====
        logger.debug(
            f"join_conversation: Entering SocketIO room '{room_name}' for ConnID={connection_id}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        # =========================
        await self.sio.enter_room(connection_id, room_name)
        self._local_connection_id_to_session_id[connection_id] = sid
        # ===== ADDED LOGGING =====
        logger.debug(
            f"join_conversation: Mapped ConnID={connection_id} to SID={sid}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        logger.debug(
            f"join_conversation: Starting or getting agent loop for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )
        # =========================

        event_stream = await self.maybe_start_agent_loop(
            sid, settings, user_id
        )
        if not event_stream:
            logger.error(
                f'join_conversation: Failed to obtain event stream after joining conversation: SID={sid} for UserID={user_id}',
                extra={'session_id': sid, 'user_id': user_id, 'connection_id': connection_id},
            )
            try:
                await self.sio.leave_room(connection_id, room_name)
                logger.debug(
                    f"join_conversation: Left SocketIO room '{room_name}' after failing to get event stream.",
                    extra={'session_id': sid, 'connection_id': connection_id}
                )
            except Exception as leave_err:
                logger.error(
                    f"join_conversation: Error leaving room '{room_name}' after stream failure: {leave_err}",
                    extra={'session_id': sid, 'connection_id': connection_id}
                )
            self._local_connection_id_to_session_id.pop(connection_id, None)
            raise RuntimeError(f'no_event_stream:{sid}')

        logger.debug(
            f"join_conversation: Successfully joined conversation and obtained event stream for SID={sid}, ConnID={connection_id}",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        return event_stream

    async def detach_from_conversation(self, conversation: Conversation):
        sid = conversation.sid
        user_id = conversation.user_id  # Get user_id from conversation object
        logger.debug(
            f"detach_from_conversation: Attempting detach for SID={sid}, UserID={user_id}",
            extra={'session_id': sid, 'user_id': user_id}
        )
        async with self._conversations_lock:
            if sid in self._active_conversations:
                conv, count = self._active_conversations[sid]
                if count > 1:
                    self._active_conversations[sid] = (conv, count - 1)
                    logger.debug(
                        f"detach_from_conversation: Decremented active count for SID={sid} to {count - 1}. Still active.",
                        extra={'session_id': sid}
                    )
                    return
                else:
                    logger.debug(
                        f"detach_from_conversation: Last active connection detached for SID={sid}. Moving to detached pool.",
                        extra={'session_id': sid}
                    )
                    self._active_conversations.pop(sid)
                    self._detached_conversations[sid] = (conversation, time.time())
            else:
                logger.warning(
                    f"detach_from_conversation: Attempted to detach SID={sid}, but it was not found in active conversations.",
                    extra={'session_id': sid}
                )
                if sid in self._detached_conversations:
                    logger.debug(
                        f"detach_from_conversation: SID={sid} was already in the detached pool.",
                        extra={'session_id': sid}
                    )

    async def _cleanup_stale(self):
        logger.debug("Cleanup task started.")
        while should_continue():
            try:
                logger.debug("_cleanup_stale: Starting cleanup cycle.")
                # --- Cleanup detached conversations immediately ---
                detached_sids_to_disconnect = []
                async with self._conversations_lock:
                    items = list(self._detached_conversations.items())
                    for sid, (conversation, detach_time) in items:
                        detached_sids_to_disconnect.append(sid)

                    conversations_to_disconnect = []
                    for sid in detached_sids_to_disconnect:
                        conversation_tuple = self._detached_conversations.pop(sid, None)
                        if conversation_tuple:
                            conversations_to_disconnect.append(conversation_tuple[0])
                            logger.debug(
                                f"_cleanup_stale: Marked detached conversation SID={sid} for disconnection.",
                                extra={'session_id': sid}
                            )

                for conversation in conversations_to_disconnect:
                    sid = conversation.sid
                    try:
                        logger.debug(
                            f"_cleanup_stale: Disconnecting detached conversation SID={sid}.",
                            extra={'session_id': sid}
                        )
                        await conversation.disconnect()
                        logger.debug(
                            f"_cleanup_stale: Successfully disconnected detached conversation SID={sid}.",
                            extra={'session_id': sid}
                        )
                    except Exception as e:
                        logger.error(
                            f"_cleanup_stale: Error disconnecting detached conversation SID={sid}: {e}",
                            exc_info=True,
                            extra={'session_id': sid}
                        )

                # --- Cleanup idle agent loops / sessions ---
                close_threshold = time.time() - self.config.sandbox.close_delay
                running_loops = list(self._local_agent_loops_by_sid.items())
                running_loops.sort(key=lambda item: item[1].last_active_ts)
                sid_to_potentially_close: list[str] = []

                logger.debug(
                    f"_cleanup_stale: Checking {len(running_loops)} running agent loops for inactivity (threshold: {self.config.sandbox.close_delay}s)."
                )
                for sid, session in running_loops:
                    state = session.agent_session.get_state()
                    last_active_str = datetime.fromtimestamp(session.last_active_ts).isoformat()
                    is_idle = session.last_active_ts < close_threshold
                    can_close = state not in [AgentState.RUNNING, None]  # Don't close running agents
                    logger.debug(
                        f"_cleanup_stale: Checking SID={sid}: LastActive={last_active_str}, State={state}, Idle={is_idle}, CanClose={can_close}",
                        extra={'session_id': sid}
                    )
                    if is_idle and can_close:
                        sid_to_potentially_close.append(sid)
                        logger.debug(
                            f"_cleanup_stale: SID={sid} is idle and in a closable state. Candidate for closing.",
                            extra={'session_id': sid}
                        )

                if not sid_to_potentially_close:
                    logger.debug("_cleanup_stale: No idle sessions eligible for closing in this cycle.")
                else:
                    logger.debug(
                        f"_cleanup_stale: Checking active connections for potential close candidates: {sid_to_potentially_close}"
                    )
                    connections = await self.get_connections( None, filter_to_sids=set(sid_to_potentially_close))
                    connected_sids = {sid for _, sid in connections.items()}
                    logger.debug(f"_cleanup_stale: Active connections found for SIDs: {connected_sids}")

                    sid_to_close = [sid for sid in sid_to_potentially_close if sid not in connected_sids]

                    if sid_to_close:
                        logger.debug(f"_cleanup_stale: Closing {len(sid_to_close)} idle and disconnected sessions: {sid_to_close}")
                        await wait_all(
                            (self._close_session(sid) for sid in sid_to_close),
                            timeout=WAIT_TIME_BEFORE_CLOSE,
                        )
                        logger.debug(f"_cleanup_stale: Finished closing batch of {len(sid_to_close)} sessions.")
                    else:
                        logger.debug("_cleanup_stale: All idle candidate sessions still have active connections. Not closing any loops this cycle.")

                logger.debug(f"_cleanup_stale: Cleanup cycle finished. Sleeping for {_CLEANUP_INTERVAL}s.")
                await asyncio.sleep(_CLEANUP_INTERVAL)
            except asyncio.CancelledError:
                logger.debug("_cleanup_stale: Task cancelled. Cleaning up remaining resources.")
                async with self._conversations_lock:
                    logger.debug(
                        f"_cleanup_stale: Disconnecting {len(self._detached_conversations)} detached conversations on cancellation."
                    )
                    conversations_to_disconnect = [conv for conv, _ in self._detached_conversations.values()]
                    self._detached_conversations.clear()

                for conversation in conversations_to_disconnect:
                    try:
                        await conversation.disconnect()
                    except Exception as e:
                        logger.error(
                            f"_cleanup_stale: Error disconnecting detached conversation SID={conversation.sid} during cancellation: {e}",
                            exc_info=True
                        )

                logger.debug(f"_cleanup_stale: Closing {len(self._local_agent_loops_by_sid)} agent loops on cancellation.")
                await wait_all(
                    self._close_session(sid) for sid in list(self._local_agent_loops_by_sid.keys())
                )
                logger.debug("_cleanup_stale: Final cleanup on cancellation complete.")
                return
            except Exception as e:
                logger.error(f'_cleanup_stale: Unexpected error during cleanup cycle: {e}', exc_info=True)
                logger.debug(f"_cleanup_stale: Sleeping for {_CLEANUP_INTERVAL}s after error.")
                await asyncio.sleep(_CLEANUP_INTERVAL)

    async def _get_conversation_store(
        self, user_id: str 
    ) -> ConversationStore:
        logger.debug(f"_get_conversation_store: Getting store instance for UserID={user_id}")
        conversation_store_class = self._conversation_store_class
        if not conversation_store_class:
            store_class_name = self.server_config.conversation_store_class
            logger.debug(f"_get_conversation_store: Conversation store class not cached. Importing '{store_class_name}'.")
            self._conversation_store_class = conversation_store_class = get_impl(
                ConversationStore,  # type: ignore
                store_class_name,
            )
            logger.debug(f"_get_conversation_store: Successfully imported and cached ConversationStore implementation: {conversation_store_class.__name__}")

        store = await conversation_store_class.get_instance(
            self.config, user_id=user_id
        )
        logger.debug(f"_get_conversation_store: Obtained store instance: {store}")
        return store

    async def get_running_agent_loops(
        self, user_id: str, filter_to_sids: set[str] | None = None
    ) -> set[str]:
        logger.debug(f"get_running_agent_loops: Called with UserID={user_id}, FilterSIDs={filter_to_sids}")
        items: Iterable[tuple[str, Session]] = self._local_agent_loops_by_sid.items()
        initial_count = len(self._local_agent_loops_by_sid)

        if filter_to_sids is not None:
            items = (item for item in items if item[0] in filter_to_sids)
        if user_id:
            items = (item for item in items if item[1].user_id == user_id)

        filtered_items = list(items)
        sids = {sid for sid, _ in filtered_items}
        logger.debug(f"get_running_agent_loops: Found {len(sids)} matching loops out of {initial_count} total.")
        return sids

    async def get_connections(
        self, user_id: str | None, filter_to_sids: set[str] | None = None
    ) -> dict[str, str]:
        logger.debug(f"get_connections: Called with UserID={user_id}, FilterSIDs={filter_to_sids}")
        connections = dict(**self._local_connection_id_to_session_id)
        initial_count = len(connections)
        logger.debug(f"get_connections: Initial connection count: {initial_count}")

        if filter_to_sids is not None:
            connections = {
                connection_id: sid
                for connection_id, sid in connections.items()
                if sid in filter_to_sids
            }
            logger.debug(f"get_connections: Connections after SID filter ({filter_to_sids}): {len(connections)}")

        if user_id:
            filtered_connections = {}
            sids_to_check = {sid for sid in connections.values()}
            logger.debug(f"get_connections: Filtering by UserID={user_id}. Checking SIDs: {sids_to_check}")
            sessions_to_check = {sid: self._local_agent_loops_by_sid.get(sid) for sid in sids_to_check}
            for connection_id, sid in connections.items():
                session = sessions_to_check.get(sid)
                if session and session.user_id == user_id:
                    filtered_connections[connection_id] = sid
                else:
                    logger.debug(
                        f"get_connections: Removing ConnID={connection_id} (SID={sid}) because session user mismatch "
                        f"(SessionUser={session.user_id if session else 'NotFound'}, TargetUser={user_id})"
                    )

            connections = filtered_connections
            logger.debug(f"get_connections: Connections after UserID filter ({user_id}): {len(connections)}")

        logger.debug(f"get_connections: Returning {len(connections)} connections.")
        return connections

    async def maybe_start_agent_loop(
        self,
        sid: str,
        settings: Settings,  # Updated Settings model
        user_id: str,  # Verified Supabase user ID
        initial_user_msg: MessageAction | None = None,
    ) -> EventStream:
        logger.debug(
            f'maybe_start_agent_loop: Checking agent loop for SID={sid}, UserID={user_id}',
            extra={'session_id': sid, 'user_id': user_id,}
        )
        session: Session | None = None
        if not await self.is_agent_loop_running(user_id, sid):
            logger.debug(
                f'maybe_start_agent_loop: Agent loop not running for SID={sid}. Starting new loop.',
                extra={'session_id': sid}
            )

            logger.debug(
                f"maybe_start_agent_loop: Checking concurrent session limit ({self.config.max_concurrent_conversations}) for UserID={user_id}",
                extra={'session_id': sid, 'user_id': user_id}
            )
            response_ids = await self.get_running_agent_loops(user_id)
            if len(response_ids) >= self.config.max_concurrent_conversations:
                logger.debug(
                    f'maybe_start_agent_loop: Max concurrent sessions ({self.config.max_concurrent_conversations}) reached for UserID={user_id}. Attempting to close oldest session.',
                    extra={'session_id': sid, 'user_id': user_id},
                )
                try:
                    conversation_store = await self._get_conversation_store(user_id)
                    conversations = await conversation_store.get_all_metadata(response_ids)
                    conversations.sort(key=_last_updated_at_key, reverse=True)  # Newest first

                    if len(conversations) >= self.config.max_concurrent_conversations:
                        oldest_conversation = conversations[-1]  # Get the oldest one
                        oldest_conversation_id = oldest_conversation.conversation_id
                        logger.debug(
                            f"maybe_start_agent_loop: Closing oldest session SID={oldest_conversation_id} "
                            f"(LastUpdated: {oldest_conversation.last_updated_at}) to make room.",
                            extra={'session_id': sid, 'user_id': user_id, 'closed_sid': oldest_conversation_id}
                        )
                        await self.close_session(oldest_conversation_id)
                    else:
                        logger.warning(
                            f"maybe_start_agent_loop: Concurrent session count discrepancy. Found {len(response_ids)} running loops "
                            f"but only {len(conversations)} metadata records.",
                            extra={'session_id': sid, 'user_id': user_id}
                        )
                except Exception as close_err:
                    logger.error(
                        f"maybe_start_agent_loop: Error closing oldest session for UserID={user_id}: {close_err}",
                        exc_info=True,
                        extra={'session_id': sid, 'user_id': user_id}
                    )

            logger.debug(
                f"maybe_start_agent_loop: Creating new Session instance for SID={sid}, UserID={user_id}",
                extra={'session_id': sid, 'user_id': user_id}
            )
            session = Session(
                sid=sid,
                file_store=self.file_store,
                config=self.config,
                sio=self.sio,
                user_id=user_id,  # Pass verified user_id
            )
            self._local_agent_loops_by_sid[sid] = session
            logger.debug(
                f"maybe_start_agent_loop: Initializing agent asynchronously for SID={sid}. InitialMsg provided: {initial_user_msg is not None}",
                extra={'session_id': sid}
            )
            asyncio.create_task(session.initialize_agent(settings, initial_user_msg))
            try:
                logger.debug(
                    f"maybe_start_agent_loop: Subscribing server to event stream for timestamp updates (CallbackID: {UPDATED_AT_CALLBACK_ID}) for SID={sid}",
                    extra={'session_id': sid}
                )
                callback = self._create_conversation_update_callback(user_id, sid)
                session.agent_session.event_stream.subscribe(
                    EventStreamSubscriber.SERVER,
                    callback,
                    UPDATED_AT_CALLBACK_ID,
                )
                logger.debug(
                    f"maybe_start_agent_loop: Successfully subscribed to event stream for SID={sid}",
                    extra={'session_id': sid}
                )
            except ValueError:
                logger.debug(
                    f"maybe_start_agent_loop: Server already subscribed to event stream (CallbackID: {UPDATED_AT_CALLBACK_ID}) for SID={sid}.",
                    extra={'session_id': sid}
                )
            except Exception as e:
                logger.error(
                    f"maybe_start_agent_loop: Error subscribing server to event stream for timestamp update for SID={sid}: {e}",
                    exc_info=True,
                    extra={'session_id': sid}
                )
        else:
            logger.debug(
                f"maybe_start_agent_loop: Agent loop already running for SID={sid}. Reusing existing session.",
                extra={'session_id': sid}
            )

        event_stream = await self._get_event_stream(sid, user_id)
        if not event_stream:
            logger.error(
                f'maybe_start_agent_loop: Failed to obtain event stream even after starting/checking agent loop for SID={sid}',
                extra={'session_id': sid},
            )
            raise RuntimeError(f'no_event_stream:{sid}')

        logger.debug(
            f"maybe_start_agent_loop: Returning event stream for SID={sid}",
            extra={'session_id': sid}
        )
        return event_stream

    async def _get_event_stream(
        self, sid: str, user_id: str
    ) -> EventStream | None:
        logger.debug(
            f'_get_event_stream: Attempting to get event stream for SID={sid}, UserID={user_id}',
            extra={'session_id': sid, 'user_id': user_id}
        )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            if user_id and session.user_id != user_id:
                logger.error(
                    f"_get_event_stream: UserID mismatch! Requested UserID={user_id} but session SID={sid} belongs to UserID={session.user_id}. Denying stream access.",
                    extra={'session_id': sid, 'user_id': user_id, 'session_user_id': session.user_id}
                )
                return None
            logger.debug(
                f'_get_event_stream: Found local agent loop session for SID={sid}. Returning its event stream.',
                extra={'session_id': sid}
            )
            return session.agent_session.event_stream

        logger.warning(
            f"_get_event_stream: No local agent loop session found for SID={sid}.",
            extra={'session_id': sid}
        )
        return None

    async def send_to_event_stream(self, connection_id: str, data: dict):
        action_type = data.get("action", "N/A") if isinstance(data, dict) else "N/A"
        logger.debug(
            f"send_to_event_stream: Received event for ConnID={connection_id}. Action: {action_type}",
            extra={'connection_id': connection_id}
        )
        sid = self._local_connection_id_to_session_id.get(connection_id)
        if not sid:
            logger.error(
                f"send_to_event_stream: No SID mapping found for ConnID={connection_id}. Cannot dispatch event.",
                extra={'connection_id': connection_id}
            )
            raise RuntimeError(f'no_connected_session:{connection_id}')

        logger.debug(
            f"send_to_event_stream: Found SID={sid} for ConnID={connection_id}. Looking for session.",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            logger.debug(
                f"send_to_event_stream: Dispatching event (Action: {action_type}) to session SID={sid} via ConnID={connection_id}",
                extra={'session_id': sid, 'connection_id': connection_id}
            )
            await session.dispatch(data)
            logger.debug(
                f"send_to_event_stream: Successfully dispatched event to session SID={sid}",
                extra={'session_id': sid, 'connection_id': connection_id}
            )
            return

        logger.error(
            f"send_to_event_stream: Found SID={sid} for ConnID={connection_id}, but no active session instance found in _local_agent_loops_by_sid.",
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        raise RuntimeError(f'no_connected_session:{connection_id}:{sid}')

    async def disconnect_from_session(self, connection_id: str):
        logger.debug(
            f'disconnect_from_session: Processing disconnect for ConnID={connection_id}',
            extra={'connection_id': connection_id}
        )
        sid = self._local_connection_id_to_session_id.pop(connection_id, None)
        logger.debug(
            f'disconnect_from_session: Removed mapping ConnID={connection_id} -> SID={sid}',
            extra={'session_id': sid, 'connection_id': connection_id}
        )
        if not sid:
            logger.warning(
                f'disconnect_from_session: No SID mapping found for disconnected ConnID={connection_id}. Possibly already disconnected or never fully joined.',
                extra={'connection_id': connection_id}
            )
            return
        logger.debug(
            f"disconnect_from_session: Connection ConnID={connection_id} removed. Session SID={sid} may remain active if other connections exist or if detached.",
            extra={'session_id': sid, 'connection_id': connection_id}
        )

    async def close_session(self, sid: str):
        logger.debug(
            f"close_session: Request received to close session SID={sid}",
            extra={'session_id': sid}
        )
        session = self._local_agent_loops_by_sid.get(sid)
        if session:
            logger.debug(
                f"close_session: Session SID={sid} found. Proceeding with closure.",
                extra={'session_id': sid}
            )
            await self._close_session(sid)
        else:
            logger.warning(
                f"close_session: Request to close session SID={sid}, but no active session found in _local_agent_loops_by_sid.",
                extra={'session_id': sid}
            )

    async def _close_session(self, sid: str):
        logger.debug(
            f'_close_session: Starting closure process for SID={sid}',
            extra={'session_id': sid}
        )
        connection_ids_to_remove = [
            connection_id
            for connection_id, conn_sid in self._local_connection_id_to_session_id.items()
            if sid == conn_sid
        ]
        if connection_ids_to_remove:
            logger.debug(
                f'_close_session: Removing {len(connection_ids_to_remove)} connection mappings associated with SID={sid}: {connection_ids_to_remove}',
                extra={'session_id': sid}
            )
            for connection_id in connection_ids_to_remove:
                self._local_connection_id_to_session_id.pop(connection_id, None)
        else:
            logger.debug(
                f"_close_session: No active connection mappings found for SID={sid}.",
                extra={'session_id': sid}
            )

        session = self._local_agent_loops_by_sid.pop(sid, None)
        if not session:
            logger.warning(
                f'_close_session: Session SID={sid} was already removed from active loops before close operation could complete.',
                extra={'session_id': sid}
            )
            return

        try:
            logger.debug(
                f'_close_session: Calling session.close() for SID={session.sid}',
                extra={'session_id': sid}
            )
            await session.close()
            logger.debug(
                f'_close_session: Successfully closed session SID={session.sid}',
                extra={'session_id': sid}
            )
        except Exception as e:
            logger.error(
                f"_close_session: Error during session.close() for SID={sid}: {e}",
                exc_info=True,
                extra={'session_id': sid}
            )

    @classmethod
    def get_instance(
        cls,
        sio: socketio.AsyncServer,
        config: AppConfig,
        file_store: FileStore,
        server_config: ServerConfig,
        monitoring_listener: MonitoringListener | None,
    ) -> ConversationManager:
        logger.debug(f"StandaloneConversationManager.get_instance: Creating new instance.")
        return StandaloneConversationManager(
            sio,
            config,
            file_store,
            server_config,
            monitoring_listener or MonitoringListener(),
        )

    def _create_conversation_update_callback(
        self, user_id: str,  conversation_id: str
    ) -> Callable:
        logger.debug(
            f"_create_conversation_update_callback: Creating callback for SID={conversation_id}, UserID={user_id}",
            extra={'session_id': conversation_id, 'user_id': user_id}
        )
        def callback(*args, **kwargs):
            event_type = args[0].__class__.__name__ if args else "UnknownEvent"
            logger.debug(
                f"_conversation_update_callback: Triggered for SID={conversation_id} by event: {event_type}. Scheduling timestamp update.",
                extra={'session_id': conversation_id, 'event_type': event_type}
            )
            call_async_from_sync(
                self._update_timestamp_for_conversation,
                GENERAL_TIMEOUT,
                user_id,
                conversation_id,
            )
        return callback

    async def _update_timestamp_for_conversation(
        self, user_id: str, conversation_id: str
    ):
        logger.debug(
            f"_update_timestamp_for_conversation: Attempting update for SID={conversation_id}, UserID={user_id}",
            extra={'session_id': conversation_id, 'user_id': user_id}
        )
        try:
            conversation_store = await self._get_conversation_store(user_id)
            logger.debug(
                f"_update_timestamp_for_conversation: Getting metadata for SID={conversation_id}",
                extra={'session_id': conversation_id}
            )
            conversation = await conversation_store.get_metadata(conversation_id)
            if conversation:
                new_timestamp = datetime.now(timezone.utc)
                conversation.last_updated_at = new_timestamp
                logger.debug(
                    f"_update_timestamp_for_conversation: Saving updated metadata for SID={conversation_id} with timestamp {new_timestamp.isoformat()}",
                    extra={'session_id': conversation_id}
                )
                await conversation_store.save_metadata(conversation)
                logger.debug(
                    f"_update_timestamp_for_conversation: Successfully updated timestamp for SID={conversation_id}",
                    extra={'session_id': conversation_id}
                )
            else:
                logger.warning(
                    f"_update_timestamp_for_conversation: Could not find conversation metadata for SID={conversation_id} to update timestamp.",
                    extra={'session_id': conversation_id}
                )
        except Exception as e:
            logger.error(
                f"_update_timestamp_for_conversation: Error updating timestamp for conversation SID={conversation_id}: {e}",
                exc_info=True,
                extra={'session_id': conversation_id}
            )


def _last_updated_at_key(conversation: ConversationMetadata) -> float:
    last_updated_at = conversation.last_updated_at
    if last_updated_at is None:
        logger.debug(
            f"_last_updated_at_key: Conversation SID={conversation.conversation_id} has None last_updated_at. Using 0.0 for sorting."
        )
        return 0.0
    return last_updated_at.timestamp()

'''

openhands/server/shared.py - Original version:-
'''
import os

import socketio
from dotenv import load_dotenv

from openhands.core.config import load_app_config
from openhands.server.config.server_config import load_server_config
from openhands.server.conversation_manager.conversation_manager import (
    ConversationManager,
)
from openhands.server.monitoring import MonitoringListener
from openhands.storage import get_file_store
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.settings.settings_store import SettingsStore
from openhands.utils.import_utils import get_impl

load_dotenv()

config = load_app_config()
server_config = load_server_config()
file_store = get_file_store(config.file_store, config.file_store_path)

client_manager = None
redis_host = os.environ.get('REDIS_HOST')
if redis_host:
    client_manager = socketio.AsyncRedisManager(
        f'redis://{redis_host}',
        redis_options={'password': os.environ.get('REDIS_PASSWORD')},
    )


sio = socketio.AsyncServer(
    async_mode='asgi', cors_allowed_origins='*', client_manager=client_manager
)

MonitoringListenerImpl = get_impl(
    MonitoringListener,
    server_config.monitoring_listener_class,
)

monitoring_listener = MonitoringListenerImpl.get_instance(config)

ConversationManagerImpl = get_impl(
    ConversationManager,  # type: ignore
    server_config.conversation_manager_class,
)

conversation_manager = ConversationManagerImpl.get_instance(  # type: ignore
    sio, config, file_store, server_config, monitoring_listener
)

SettingsStoreImpl = get_impl(SettingsStore, server_config.settings_store_class)  # type: ignore

ConversationStoreImpl = get_impl(
    ConversationStore,  # type: ignore
    server_config.conversation_store_class,
)

'''

openhands/server/shared.py - Adjusted version:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/shared.py
# Action: REPLACE
# Changes: [Re-introduced global Supabase client placeholder, lock, initialization logic, and get_supabase helper]

import os
import asyncio

import socketio # type: ignore
from dotenv import load_dotenv
# Use official supabase-py async imports
from supabase import AsyncClient, ClientOptions, acreate_client # type: ignore

from openhands.core.config import load_app_config, AppConfig
from openhands.core.logger import openhands_logger as logger
from openhands.server.config.server_config import load_server_config, ServerConfig
from openhands.server.conversation_manager.conversation_manager import ConversationManager
from openhands.server.monitoring import MonitoringListener
from openhands.storage import get_file_store
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.settings.settings_store import SettingsStore
from openhands.utils.import_utils import get_impl

load_dotenv()

# --- Configuration Loading ---
config: AppConfig = load_app_config()
server_config: ServerConfig = load_server_config()
file_store = get_file_store(config.file_store, config.file_store_path)

# --- Global Supabase Client Placeholder and Lock ---
supabase_client: AsyncClient | None = None
_init_lock = asyncio.Lock()

# --- Global Initialization Logic (including Supabase) ---
async def initialize_shared_services():
    """Initializes shared services including the global Supabase client."""
    global supabase_client
    # Use lock to prevent race conditions during initialization
    async with _init_lock:
        if supabase_client is not None:
            # logger.debug("Global Supabase client already initialized.")
            return # Already initialized

        logger.info("Attempting to initialize global Supabase client...")
        supabase_url = os.environ.get("SUPABASE_URL")
        supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

        if supabase_url and supabase_key:
            try:
                # Initialize client with PKCE flow type, but default memory storage
                # Server-side flows might still have issues without CookieStorage,
                # but middleware needs *a* client for get_user.
                client_options = ClientOptions(
                    flow_type="pkce"
                    # persist_session=True, # Less relevant without specific storage adapter
                    # auto_refresh_token=True
                )
                logger.info(f"Using ClientOptions for global client: flow_type='pkce'")
                temp_client = await asyncio.wait_for(
                    acreate_client(supabase_url, supabase_key, options=client_options),
                    timeout=15.0 # Increased timeout slightly
                )
                if getattr(temp_client, 'auth', None):
                    logger.info("Global Async Supabase client initialized successfully.")
                    supabase_client = temp_client # Assign to global variable
                else:
                    logger.error("Global Supabase client initialized BUT auth attribute missing!")
                    supabase_client = None # Ensure it's None on failure
            except asyncio.TimeoutError:
                logger.error("Global Supabase client initialization timed out!")
                supabase_client = None
            except Exception as e:
                logger.error(f"Failed to initialize global Supabase client: {e}", exc_info=True)
                supabase_client = None
        else:
            missing = [v for v, k in [("SUPABASE_URL", supabase_url), ("SUPABASE_KEY", supabase_key)] if not k]
            logger.error(f"Missing required Supabase env vars for global client: {', '.join(missing)}")
            supabase_client = None

        status = "Initialized" if supabase_client else "Failed"
        logger.info(f"Global Supabase client initialization attempt complete: {status}")

    # Initialize other global services here if needed
    logger.info("Other shared services initialization complete (if any).")


# --- Helper to get client (now returns global instance, ensures init) ---
async def get_supabase() -> AsyncClient | None:
    """
    Gets the globally initialized Supabase client.
    Triggers initialization if called before lifespan startup completes.
    """
    if supabase_client is None:
        # Attempt initialization if not already done (e.g., middleware called before lifespan finishes)
        logger.warning("get_supabase called but global client is None. Attempting initialization...")
        await initialize_shared_services()
    # Return the current state of the global client (might still be None if init failed)
    return supabase_client

# --- Socket.IO and other shared components ---
client_manager = None
redis_host = os.environ.get('REDIS_HOST')
if redis_host:
    logger.info(f"Using Redis client manager: {redis_host}")
    try:
        # Ensure correct password handling for redis-py >= 4.0
        redis_pw = os.environ.get('REDIS_PASSWORD')
        redis_opts = {'password': redis_pw} if redis_pw else {}
        client_manager = socketio.AsyncRedisManager(
            f'redis://{redis_host}',
            redis_options=redis_opts
        )
    except Exception as e:
        logger.error(f"Failed Redis init: {e}", exc_info=True)
        client_manager = None
else:
    logger.info("Using default Socket.IO AsyncManager")

sio: socketio.AsyncServer | None = None # Placeholder, set in listen.py

monitoring_listener = None
try:
    MonitoringListenerImpl = get_impl(MonitoringListener, server_config.monitoring_listener_class)
    monitoring_listener = MonitoringListenerImpl.get_instance(config)
except Exception as e:
    logger.error(f"Failed MonitoringListener init: {e}", exc_info=True)

conversation_manager = None
try:
    ConversationManagerImpl = get_impl(ConversationManager, server_config.conversation_manager_class) # type: ignore
    conversation_manager = ConversationManagerImpl.get_instance(
        None, config, file_store, server_config, monitoring_listener # Pass None for sio initially
    )
except Exception as e:
    logger.error(f"Failed ConversationManager init: {e}", exc_info=True)

SettingsStoreImpl = None
try:
    SettingsStoreImpl = get_impl(SettingsStore, server_config.settings_store_class) # type: ignore
except Exception as e:
    logger.error(f"Failed SettingsStore impl get: {e}", exc_info=True)

ConversationStoreImpl = None
try:
    ConversationStoreImpl = get_impl(ConversationStore, server_config.conversation_store_class) # type: ignore
except Exception as e:
    logger.error(f"Failed ConversationStore impl get: {e}", exc_info=True)
'''

openhands/server/listen_socket.py - Original version:-
'''
from urllib.parse import parse_qs

from socketio.exceptions import ConnectionRefusedError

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
from openhands.server.shared import (
    SettingsStoreImpl,
    config,
    conversation_manager,
    sio,
)
from openhands.storage.conversation.conversation_validator import (
    ConversationValidatorImpl,
)


@sio.event
async def connect(connection_id: str, environ):
    logger.info(f'sio:connect: {connection_id}')
    query_params = parse_qs(environ.get('QUERY_STRING', ''))
    latest_event_id = int(query_params.get('latest_event_id', [-1])[0])
    conversation_id = query_params.get('conversation_id', [None])[0]
    if not conversation_id:
        logger.error('No conversation_id in query params')
        raise ConnectionRefusedError('No conversation_id in query params')

    cookies_str = environ.get('HTTP_COOKIE', '')
    conversation_validator = ConversationValidatorImpl()
    user_id, github_user_id = await conversation_validator.validate(
        conversation_id, cookies_str
    )

    settings_store = await SettingsStoreImpl.get_instance(config, user_id)
    settings = await settings_store.load()

    if not settings:
        raise ConnectionRefusedError(
            'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
        )

    event_stream = await conversation_manager.join_conversation(
        conversation_id, connection_id, settings, user_id, github_user_id
    )
    logger.info(
        f'Connected to conversation {conversation_id} with connection_id {connection_id}. Replaying event stream...'
    )
    agent_state_changed = None
    async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
    async for event in async_stream:
        logger.info(f'oh_event: {event.__class__.__name__}')
        if isinstance(
            event,
            (NullAction, NullObservation, RecallAction, RecallObservation),
        ):
            continue
        elif isinstance(event, AgentStateChangedObservation):
            agent_state_changed = event
        else:
            await sio.emit('oh_event', event_to_dict(event), to=connection_id)
    if agent_state_changed:
        await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
    logger.info(f'Finished replaying event stream for conversation {conversation_id}')


@sio.event
async def oh_user_action(connection_id: str, data: dict):
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def oh_action(connection_id: str, data: dict):
    # TODO: Remove this handler once all clients are updated to use oh_user_action
    # Keeping for backward compatibility with in-progress sessions
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def disconnect(connection_id: str):
    logger.info(f'sio:disconnect:{connection_id}')
    await conversation_manager.disconnect_from_session(connection_id)

'''

openhands/server/listen_socket.py -  Adjusted versions:-
'''
# Path: openhands/server/listen_socket.py
import traceback
from urllib.parse import parse_qs

from socketio.exceptions import ConnectionRefusedError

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
from openhands.server.shared import (
    SettingsStoreImpl,
    config,
    conversation_manager,
    sio,
)
from openhands.storage.conversation.conversation_validator import (
    ConversationValidatorImpl,
)


@sio.event
async def connect(connection_id: str, environ):
    """Handle WebSocket connection requests."""
    try:
        # Basic connection logging
        logger.info(f'sio:connect: {connection_id}')
        print(f"SOCKET DEBUG: Connection attempt with SID={connection_id}")
        
        # Parse query parameters
        query_params = parse_qs(environ.get('QUERY_STRING', ''))
        latest_event_id = int(query_params.get('latest_event_id', [-1])[0])
        conversation_id = query_params.get('conversation_id', [None])[0]
        
        # Debug log query params (excluding sensitive data)
        safe_params = {k: v for k, v in query_params.items() if k != 'token'}
        print(f"SOCKET DEBUG: Query params: {safe_params}")
        
        if not conversation_id:
            logger.error('No conversation_id in query params')
            print("SOCKET DEBUG: Missing conversation_id, rejecting connection")
            raise ConnectionRefusedError('No conversation_id in query params')

        # UPDATED: Get user_id directly from the query params first (new method)
        # This allows front-end to pass user_id directly
        user_id = query_params.get('user_id', [None])[0]
        
        # If no user_id in query, fall back to token or cookie validation (original method)
        if not user_id:
            cookies_str = environ.get('HTTP_COOKIE', '')
            conversation_validator = ConversationValidatorImpl()
            validated_user_id, github_user_id = await conversation_validator.validate(
                conversation_id, cookies_str
            )
            user_id = validated_user_id
            
        # Log the user_id we're using
        print(f"SOCKET DEBUG: Using user_id: {user_id}")
        
        if not user_id:
            logger.error('No user_id provided or validated')
            print("SOCKET DEBUG: No user_id provided or validated, rejecting connection")
            raise ConnectionRefusedError('User ID required')

        # Load user settings
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings = await settings_store.load()

        if not settings:
            print(f"SOCKET DEBUG: Settings not found for user_id {user_id}, rejecting connection")
            raise ConnectionRefusedError(
                'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
            )

        # FIXED: Don't pass github_user_id parameter to match the expected method signature
        # The StandaloneConversationManager.join_conversation() method expects exactly 5 arguments:
        # self, conversation_id, connection_id, settings, user_id
        try:
            print(f"SOCKET DEBUG: Joining conversation with correct arguments")
            event_stream = await conversation_manager.join_conversation(
                conversation_id, connection_id, settings, user_id
            )
        except TypeError as e:
            # If we still get a TypeError, log it with detailed information
            print(f"SOCKET DEBUG: Method signature error: {str(e)}")
            logger.error(f"Method signature error in join_conversation: {str(e)}")
            raise ConnectionRefusedError(f'Server configuration error: {str(e)}')
        
        if event_stream is None:
            print("SOCKET DEBUG: Failed to join conversation, event_stream is None")
            raise ConnectionRefusedError('Failed to join conversation')
            
        logger.info(
            f'Connected to conversation {conversation_id} with connection_id {connection_id}. Replaying event stream...'
        )
        
        # Event replay logic
        agent_state_changed = None
        async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
        events_replayed = 0
        
        async for event in async_stream:
            # Log each event type
            event_type = type(event).__name__
            logger.info(f'oh_event: {event_type}')
            
            if isinstance(
                event,
                (NullAction, NullObservation, RecallAction, RecallObservation),
            ):
                continue
            elif isinstance(event, AgentStateChangedObservation):
                agent_state_changed = event
            else:
                await sio.emit('oh_event', event_to_dict(event), to=connection_id)
                events_replayed += 1
                
        # Send final agent state if available
        if agent_state_changed:
            await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
            events_replayed += 1
            
        print(f"SOCKET DEBUG: Replay complete. Sent {events_replayed} events.")
        logger.info(f'Finished replaying event stream for conversation {conversation_id}')
        
    except ConnectionRefusedError as e:
        # Re-raise with original message
        raise e
    except Exception as e:
        # Log unexpected errors but provide a generic message to client
        import traceback
        error_trace = traceback.format_exc()
        logger.error(f"Unexpected error during connection: {str(e)}\n{error_trace}")
        print(f"SOCKET DEBUG: Unexpected error: {str(e)}")
        raise ConnectionRefusedError('Internal server error during connection')


@sio.event
async def oh_user_action(connection_id: str, data: dict):
    """Handle user actions sent via WebSocket."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def oh_action(connection_id: str, data: dict):
    """Backward compatibility handler."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def disconnect(connection_id: str):
    """Handle WebSocket disconnection."""
    logger.info(f'sio:disconnect:{connection_id}')
    print(f"SOCKET DEBUG: Client disconnecting, SID={connection_id}")
    await conversation_manager.disconnect_from_session(connection_id)
'''

openhands/server/listen.py - Original version:-
'''
import socketio

from openhands.server.app import app as base_app
from openhands.server.listen_socket import sio
from openhands.server.middleware import (
    AttachConversationMiddleware,
    CacheControlMiddleware,
    GitHubTokenMiddleware,
    InMemoryRateLimiter,
    LocalhostCORSMiddleware,
    RateLimitMiddleware,
)
from openhands.server.static import SPAStaticFiles

base_app.mount(
    '/', SPAStaticFiles(directory='./frontend/build', html=True), name='dist'
)

base_app.add_middleware(
    LocalhostCORSMiddleware,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

base_app.add_middleware(CacheControlMiddleware)
base_app.add_middleware(
    RateLimitMiddleware,
    rate_limiter=InMemoryRateLimiter(requests=10, seconds=1),
)
base_app.middleware('http')(AttachConversationMiddleware(base_app))
base_app.middleware('http')(GitHubTokenMiddleware(base_app))

app = socketio.ASGIApp(sio, other_asgi_app=base_app)

'''

openhands/server/listen.py - Adjusted version:-
'''
# Path: openhands/server/listen.py
import socketio

from openhands.server.app import app as base_app
from openhands.server.middleware import (
    AttachConversationMiddleware,
    CacheControlMiddleware,
    SupabaseAuthMiddleware,  # Keep Supabase auth middleware
    InMemoryRateLimiter,
    RateLimitMiddleware,
)
from openhands.server.static import SPAStaticFiles
from openhands.core.logger import openhands_logger as logger

# Define allowed origins for Socket.IO connections
# IMPORTANT: This is the key fix - explicitly include your domain
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://kooder.dev",  # Add your production domain
    "https://www.kooder.dev",  # Include www subdomain if needed
    "https://*.kooder.dev",  # Wildcard for all subdomains
    "http://kooder.dev",  # HTTP version (if applicable)
]

# Log the allowed origins for debugging
print(f"SOCKET DEBUG: Allowing WebSocket origins: {allowed_origins}")
logger.info(f"Configuring Socket.IO with allowed origins: {allowed_origins}")

# Create Socket.IO server with proper configuration
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins=allowed_origins,  # Set allowed origins
    cors_credentials=True,
    logger=True,              # Enable Socket.IO logger
    engineio_logger=True,     # Enable Engine.IO logger for debugging
    ping_timeout=25,          # Increase ping timeout for stability
    ping_interval=15,         # Decrease ping interval for faster detection
)

# Make it available to the shared module
from openhands.server import shared
shared.sio = sio

# Add debug ping handler
@sio.event
async def debug_ping(sid, data):
    """Simple ping handler to test Socket.IO connection."""
    print(f"SOCKET DEBUG: Received ping from {sid}, data: {data}")
    logger.info(f"Received ping from {sid}")
    return {"status": "ok", "message": "pong", "sid": sid}

# Mount static files
try:
    base_app.mount(
        '/', SPAStaticFiles(directory='./frontend/build', html=True), name='dist'
    )
    print("SOCKET DEBUG: Mounted static files from './frontend/build'")
except Exception as e:
    logger.error(f"Error mounting static files: {e}")
    print(f"SOCKET DEBUG: Error mounting static files: {e}")

# Keep all original middleware
base_app.add_middleware(CacheControlMiddleware)
base_app.add_middleware(
    RateLimitMiddleware,
    rate_limiter=InMemoryRateLimiter(
        requests=50,
        seconds=5
    )
)
# Keep SupabaseAuthMiddleware for regular HTTP routes
base_app.add_middleware(SupabaseAuthMiddleware)
base_app.add_middleware(AttachConversationMiddleware)

# Import socket event handlers
from openhands.server import listen_socket  # noqa

# Create the ASGI application with Socket.IO
app = socketio.ASGIApp(
    sio, 
    other_asgi_app=base_app,
    socketio_path='/socket.io'  # Ensure path matches client expectations
)

print("SOCKET DEBUG: ASGI application created with Socket.IO server mounted at /socket.io")
logger.info("ASGI application created with Socket.IO server mounted at /socket.io path")
'''


SECONDARY Files

frontend/src/context/ws-client-provider.tsx - Adjusted version showing user_id parameter:-
'''
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable prefer-template */
/* eslint-disable object-shorthand */
/* eslint-disable consistent-return */
/* eslint-disable no-console */
// Path: frontend/src/context/ws-client-provider.tsx
import React from "react";
import { io, Socket } from "socket.io-client";
import EventLogger from "#/utils/event-logger";
import { handleAssistantMessage } from "#/services/actions";
import { showChatError } from "#/utils/error-handler";
import { useRate } from "#/hooks/use-rate";
import { OpenHandsParsedEvent } from "#/types/core";
import {
  AssistantMessageAction,
  UserMessageAction,
} from "#/types/core/actions";

// Type guards for event handling
const isOpenHandsEvent = (event: unknown): event is OpenHandsParsedEvent =>
  typeof event === "object" &&
  event !== null &&
  "id" in event &&
  "source" in event &&
  "message" in event &&
  "timestamp" in event;

const isUserMessage = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction =>
  "source" in event &&
  "type" in event &&
  event.source === "user" &&
  event.type === "message";

const isAssistantMessage = (
  event: OpenHandsParsedEvent,
): event is AssistantMessageAction =>
  "source" in event &&
  "type" in event &&
  event.source === "agent" &&
  event.type === "message";

const isMessageAction = (
  event: OpenHandsParsedEvent,
): event is UserMessageAction | AssistantMessageAction =>
  isUserMessage(event) || isAssistantMessage(event);

export enum WsClientProviderStatus {
  CONNECTING,
  CONNECTED,
  DISCONNECTED,
}

interface UseWsClient {
  status: WsClientProviderStatus;
  isLoadingMessages: boolean;
  events: Record<string, unknown>[];
  send: (event: Record<string, unknown>) => void;
}

const WsClientContext = React.createContext<UseWsClient>({
  status: WsClientProviderStatus.DISCONNECTED,
  isLoadingMessages: true,
  events: [],
  send: () => {
    throw new Error("not connected");
  },
});

interface ErrorArg {
  message?: string;
  data?: ErrorArgData | unknown;
}

interface ErrorArgData {
  msg_id: string;
}

export function updateStatusWhenErrorMessagePresent(data: ErrorArg | unknown) {
  const isObject = (val: unknown): val is object =>
    !!val && typeof val === "object";
  const isString = (val: unknown): val is string => typeof val === "string";
  if (isObject(data) && "message" in data && isString(data.message)) {
    if (data.message === "websocket error") {
      return;
    }
    let msgId: string | undefined;
    let metadata: Record<string, unknown> = {};

    if ("data" in data && isObject(data.data)) {
      if ("msg_id" in data.data && isString(data.data.msg_id)) {
        msgId = data.data.msg_id;
      }
      metadata = data.data as Record<string, unknown>;
    }

    showChatError({
      message: data.message,
      source: "websocket",
      metadata,
      msgId,
    });
  }
}

interface WsClientProviderProps {
  conversationId: string;
  userId?: string; // Add userId prop
}

export function WsClientProvider({
  conversationId,
  userId,
  children,
}: React.PropsWithChildren<WsClientProviderProps>) {
  const sioRef = React.useRef<Socket | null>(null);
  const [status, setStatus] = React.useState(
    WsClientProviderStatus.DISCONNECTED,
  );
  const [events, setEvents] = React.useState<Record<string, unknown>[]>([]);
  const lastEventRef = React.useRef<Record<string, unknown> | null>(null);
  const messageRateHandler = useRate({ threshold: 250 });

  function send(event: Record<string, unknown>) {
    if (!sioRef.current) {
      EventLogger.error("WebSocket is not connected.");
      return;
    }
    sioRef.current.emit("oh_user_action", event);
  }

  function handleConnect() {
    console.info("WebSocket connected successfully.");
    setStatus(WsClientProviderStatus.CONNECTED);
  }

  function handleMessage(event: Record<string, unknown>) {
    if (isOpenHandsEvent(event) && isMessageAction(event)) {
      messageRateHandler.record(new Date().getTime());
    }
    setEvents((prevEvents) => [...prevEvents, event]);
    if (
      typeof event.id === "number" ||
      (typeof event.id === "string" && !Number.isNaN(parseInt(event.id, 10)))
    ) {
      lastEventRef.current = event;
    }

    handleAssistantMessage(event);
  }

  function handleDisconnect(reason: string) {
    console.warn(`WebSocket disconnected. Reason: ${reason}`);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    const sio = sioRef.current;
    if (!sio) {
      return;
    }
    if (lastEventRef.current?.id) {
      sio.io.opts.query = sio.io.opts.query || {};
      sio.io.opts.query.latest_event_id = lastEventRef.current.id;
    }
  }

  function handleError(error: unknown) {
    console.error("WebSocket connection error:", error);
    console.error(
      "WS: Connection URL:",
      window.location.protocol + "//" + window.location.host,
    );
    console.error("WS: Origin:", window.location.origin);
    setStatus(WsClientProviderStatus.DISCONNECTED);
    updateStatusWhenErrorMessagePresent(error);
  }

  // Reset last event when conversation changes
  React.useEffect(() => {
    lastEventRef.current = null;
  }, [conversationId]);

  // WebSocket connection effect
  React.useEffect(() => {
    if (!conversationId) {
      console.warn("WS: No conversation ID provided, cannot connect.");
      return;
    }

    // Check if userId is available - if not, log a warning
    if (!userId) {
      console.warn("WS: No user ID provided, connection may fail.");
    } else {
      console.info(
        `WS: Setting up WebSocket connection for user ${userId} and conversation ${conversationId}`,
      );
    }

    setStatus(WsClientProviderStatus.CONNECTING);

    const lastEvent = lastEventRef.current;
    const query: Record<string, any> = {
      latest_event_id: lastEvent?.id ?? -1,
      conversation_id: conversationId,
    };

    // Add user_id to query parameters if available
    if (userId) {
      query.user_id = userId;
    }

    const baseUrl = window.location.protocol + "//" + window.location.host;
    console.info(`WS: Connecting to ${baseUrl} with query:`, query);

    // Disconnect previous socket if exists
    if (sioRef.current) {
      console.info("WS: Disconnecting previous socket instance.");
      sioRef.current.disconnect();
    }

    // Create new Socket.IO instance
    const newSio = io(baseUrl, {
      transports: ["websocket"],
      path: "/socket.io",
      query: query,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 20000,
    });

    // Attach event listeners
    newSio.on("connect", handleConnect);
    newSio.on("oh_event", handleMessage);
    newSio.on("connect_error", handleError);
    newSio.on("disconnect", handleDisconnect);

    sioRef.current = newSio;

    return () => {
      // Clean up on unmount or when dependencies change
      if (newSio) {
        newSio.off("connect", handleConnect);
        newSio.off("oh_event", handleMessage);
        newSio.off("connect_error", handleError);
        newSio.off("disconnect", handleDisconnect);

        newSio.disconnect();
      }
      sioRef.current = null;
    };
  }, [conversationId, userId]); // Add userId to dependency array

  const value = React.useMemo<UseWsClient>(
    () => ({
      status,
      isLoadingMessages: messageRateHandler.isUnderThreshold,
      events,
      send,
    }),
    [status, messageRateHandler.isUnderThreshold, events],
  );

  return (
    <WsClientContext.Provider value={value}>
      {children}
    </WsClientContext.Provider>
  );
}

export function useWsClient() {
  const context = React.useContext(WsClientContext);
  return context;
}

'''

frontend/src/routes/_oh.app/route.tsx - Adjusted version :-
'''
// Path: frontend/src/routes/_oh.app/route.tsx
import { useDisclosure } from "@heroui/react";
import React from "react";
import { Outlet, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { FaServer } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import {
  ConversationProvider,
  useConversation,
} from "#/context/conversation-context";
import { Controls } from "#/components/features/controls/controls";
import { clearMessages, addUserMessage } from "#/state/chat-slice";
import { clearTerminal } from "#/state/command-slice";
import { useEffectOnce } from "#/hooks/use-effect-once";
import CodeIcon from "#/icons/code.svg?react";
import GlobeIcon from "#/icons/globe.svg?react";
import ListIcon from "#/icons/list-type-number.svg?react";
import { clearJupyter } from "#/state/jupyter-slice";
import { FilesProvider } from "#/context/files";
import { ChatInterface } from "../../components/features/chat/chat-interface";
import { WsClientProvider } from "#/context/ws-client-provider";
import { EventHandler } from "./event-handler";
import { useConversationConfig } from "#/hooks/query/use-conversation-config";
import { Container } from "#/components/layout/container";
import {
  Orientation,
  ResizablePanel,
} from "#/components/layout/resizable-panel";
import Security from "#/components/shared/modals/security/security";
import { useEndSession } from "#/hooks/use-end-session";
import { useUserConversation } from "#/hooks/query/use-user-conversation";
import { ServedAppLabel } from "#/components/layout/served-app-label";
import { TerminalStatusLabel } from "#/components/features/terminal/terminal-status-label";
import { useSettings } from "#/hooks/query/use-settings";
import { clearFiles, clearInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { useAuth } from "#/context/auth-context"; // Import the auth context

function AppContent() {
  useConversationConfig();
  const { t } = useTranslation();
  const { data: settings } = useSettings();
  const { conversationId } = useConversation();
  const { data: conversation, isFetched } = useUserConversation(
    conversationId || null,
  );
  const { initialPrompt, files } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const dispatch = useDispatch();
  const endSession = useEndSession();
  const navigate = useNavigate();

  // Get authentication state and user information
  const { user, isLoading: isAuthLoading } = useAuth();

  const [width, setWidth] = React.useState(window.innerWidth);

  const secrets = React.useMemo(
    // secrets to filter go here
    () => [].filter((secret) => secret !== null),
    [],
  );

  const Terminal = React.useMemo(
    () => React.lazy(() => import("#/components/features/terminal/terminal")),
    [],
  );

  // Check authentication and redirect if needed
  React.useEffect(() => {
    if (!isAuthLoading && !user) {
      console.info("User not authenticated, redirecting to home page");
      displayErrorToast("Please sign in to access this page");
      navigate("/");
    }
  }, [user, isAuthLoading, navigate]);

  React.useEffect(() => {
    if (isFetched && !conversation) {
      displayErrorToast(
        "This conversation does not exist, or you do not have permission to access it.",
      );
      endSession();
    }
  }, [conversation, isFetched]);

  React.useEffect(() => {
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
    if (conversationId && (initialPrompt || files.length > 0)) {
      dispatch(
        addUserMessage({
          content: initialPrompt || "",
          imageUrls: files || [],
          timestamp: new Date().toISOString(),
          pending: true,
        }),
      );
      dispatch(clearInitialPrompt());
      dispatch(clearFiles());
    }
  }, [conversationId]);

  useEffectOnce(() => {
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
  });

  function handleResize() {
    setWidth(window.innerWidth);
  }

  React.useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const {
    isOpen: securityModalIsOpen,
    onOpen: onSecurityModalOpen,
    onOpenChange: onSecurityModalOpenChange,
  } = useDisclosure();

  function renderMain() {
    if (width <= 640) {
      return (
        <div className="rounded-xl overflow-hidden border border-neutral-600 w-full">
          <ChatInterface />
        </div>
      );
    }
    return (
      <ResizablePanel
        orientation={Orientation.HORIZONTAL}
        className="grow h-full min-h-0 min-w-0"
        initialSize={500}
        firstClassName="rounded-xl overflow-hidden border border-neutral-600 bg-base-secondary"
        secondClassName="flex flex-col overflow-hidden"
        firstChild={<ChatInterface />}
        secondChild={
          <ResizablePanel
            orientation={Orientation.VERTICAL}
            className="grow h-full min-h-0 min-w-0"
            initialSize={500}
            firstClassName="rounded-xl overflow-hidden border border-neutral-600"
            secondClassName="flex flex-col overflow-hidden"
            firstChild={
              <Container
                className="h-full"
                labels={[
                  {
                    label: t(I18nKey.WORKSPACE$TITLE),
                    to: "",
                    icon: <CodeIcon />,
                  },
                  { label: "Jupyter", to: "jupyter", icon: <ListIcon /> },
                  {
                    label: <ServedAppLabel />,
                    to: "served",
                    icon: <FaServer />,
                  },
                  {
                    label: (
                      <div className="flex items-center gap-1">
                        {t(I18nKey.BROWSER$TITLE)}
                      </div>
                    ),
                    to: "browser",
                    icon: <GlobeIcon />,
                  },
                ]}
              >
                <FilesProvider>
                  <Outlet />
                </FilesProvider>
              </Container>
            }
            secondChild={
              <Container
                className="h-full overflow-scroll"
                label={<TerminalStatusLabel />}
              >
                {/* Terminal uses some API that is not compatible in a server-environment. For this reason, we lazy load it to ensure
                 * that it loads only in the client-side. */}
                <React.Suspense fallback={<div className="h-full" />}>
                  <Terminal secrets={secrets} />
                </React.Suspense>
              </Container>
            }
          />
        }
      />
    );
  }

  // If authentication is loading, show a loading state
  if (isAuthLoading) {
    return <div>Loading...</div>;
  }

  // If user is not authenticated, don't render the app content
  // (the redirect will happen from the useEffect)
  if (!user) {
    return null;
  }

  // Pass the user ID to the WebSocket provider
  return (
    <WsClientProvider conversationId={conversationId} userId={user.id}>
      <EventHandler>
        <div data-testid="app-route" className="flex flex-col h-full gap-3">
          <div className="flex h-full overflow-auto">{renderMain()}</div>

          <Controls
            setSecurityOpen={onSecurityModalOpen}
            showSecurityLock={!!settings?.SECURITY_ANALYZER}
          />
          {settings && (
            <Security
              isOpen={securityModalIsOpen}
              onOpenChange={onSecurityModalOpenChange}
              securityAnalyzer={settings.SECURITY_ANALYZER}
            />
          )}
        </div>
      </EventHandler>
    </WsClientProvider>
  );
}

function App() {
  return (
    <ConversationProvider>
      <AppContent />
    </ConversationProvider>
  );
}

export default App;

'''

I'll analyze the code and identify the issue with the WebSocket connection in this open-source application. The key error is `'NoneType' object has no attribute 'enter_room'` which occurs after successful authentication and connection upgrade.

## Root Cause Analysis

After examining the code carefully, I've identified the primary issue:

**The `sio` (Socket.IO server) instance is initialized in `listen.py` but isn't properly shared with the `standalone_conversation_manager.py` module.**

In the original version, `shared.py` defines the `sio` object that's imported by other modules. But in the adjusted version, a circular import problem was introduced:

1. `shared.py` initially sets `sio = None`
2. `listen.py` creates the actual Socket.IO server and tries to update `shared.sio`
3. But by the time `standalone_conversation_manager.py` is initialized, it's using the original `None` value

This explains the `NoneType has no attribute 'enter_room'` error - the manager is trying to call methods on a null Socket.IO server.

## Solution

I'll implement a proper fix by ensuring the Socket.IO server is correctly initialized and shared between modules:
WebSocket Connection Fix: Solution Plan
Problem Diagnosis
After analyzing the code, I've identified the core issue causing the 'NoneType' object has no attribute 'enter_room' error:

The Socket.IO server instance (sio) is being initialized in listen.py but not properly shared with standalone_conversation_manager.py
The shared.py module creates placeholder variables but the actual initialization happens too late
There's a circular dependency between modules that's causing the Socket.IO server to be None when needed

Solution Approach
I'll implement the following changes to fix the WebSocket connection issues:

Fix the Socket.IO Instance Sharing:

Modify the initialization order to ensure the Socket.IO server is fully configured before being used
Fix circular dependencies between modules


Adjust Connection Handling:

Update the WebSocket connect handler to properly extract and verify user_id
Ensure proper parameter passing to the conversation manager


Update Room Joining Logic:

Ensure the Socket.IO server instance is available when enter_room is called
Fix the method signature mismatch in join_conversation



Implementation Files
I'll modify these key files:

openhands/server/shared.py - Fix the initialization order and Socket.IO reference
openhands/server/listen.py - Ensure Socket.IO is properly initialized before use
openhands/server/standalone_conversation_manager.py - Fix method signatures and Socket.IO access
openhands/server/listen_socket.py - Update connection handling and parameter passing

This approach addresses the root cause while maintaining the authentication flow and WebSocket connection mechanism.

Let me implement the specific code changes needed to fix this issue:
Fix 1: Shared.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/shared.py
# Action: REPLACE
# Changes: [Fixed Socket.IO initialization and reference sharing]

import os
import asyncio

import socketio
from dotenv import load_dotenv
from supabase import AsyncClient, ClientOptions, acreate_client

from openhands.core.config import load_app_config, AppConfig
from openhands.core.logger import openhands_logger as logger
from openhands.server.config.server_config import load_server_config, ServerConfig
from openhands.server.conversation_manager.conversation_manager import ConversationManager
from openhands.server.monitoring import MonitoringListener
from openhands.storage import get_file_store
from openhands.storage.conversation.conversation_store import ConversationStore
from openhands.storage.settings.settings_store import SettingsStore
from openhands.utils.import_utils import get_impl

load_dotenv()

# --- Configuration Loading ---
config: AppConfig = load_app_config()
server_config: ServerConfig = load_server_config()
file_store = get_file_store(config.file_store, config.file_store_path)

# --- Global Supabase Client Placeholder and Lock ---
supabase_client: AsyncClient | None = None
_init_lock = asyncio.Lock()

# --- Socket.IO Configuration ---
# Initialize Socket.IO server here instead of in listen.py
client_manager = None
redis_host = os.environ.get('REDIS_HOST')
if redis_host:
    logger.info(f"Using Redis client manager: {redis_host}")
    try:
        redis_pw = os.environ.get('REDIS_PASSWORD')
        redis_opts = {'password': redis_pw} if redis_pw else {}
        client_manager = socketio.AsyncRedisManager(
            f'redis://{redis_host}',
            redis_options=redis_opts
        )
        logger.info("Successfully created Redis client manager")
    except Exception as e:
        logger.error(f"Failed Redis init: {e}", exc_info=True)
        client_manager = None
else:
    logger.info("Using default Socket.IO AsyncManager")

# Define allowed origins for Socket.IO connections
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://kooder.dev",
    "https://www.kooder.dev",
    "https://*.kooder.dev",
    "http://kooder.dev",
    "*",  # Use "*" for development - remove in production
]

# Create Socket.IO server with proper configuration
logger.info(f"Initializing Socket.IO server with allowed origins: {allowed_origins}")
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins=allowed_origins,
    cors_credentials=True,
    logger=True,
    engineio_logger=True,
    ping_timeout=25,
    ping_interval=15,
    client_manager=client_manager
)

# --- Global Initialization Logic ---
async def initialize_shared_services():
    """Initializes shared services including the global Supabase client."""
    global supabase_client
    
    # Use lock to prevent race conditions during initialization
    async with _init_lock:
        if supabase_client is not None:
            return # Already initialized

        logger.info("Attempting to initialize global Supabase client...")
        supabase_url = os.environ.get("SUPABASE_URL")
        supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

        if supabase_url and supabase_key:
            try:
                client_options = ClientOptions(flow_type="pkce")
                logger.info(f"Using ClientOptions for global client: flow_type='pkce'")
                temp_client = await asyncio.wait_for(
                    acreate_client(supabase_url, supabase_key, options=client_options),
                    timeout=15.0
                )
                if getattr(temp_client, 'auth', None):
                    logger.info("Global Async Supabase client initialized successfully.")
                    supabase_client = temp_client
                else:
                    logger.error("Global Supabase client initialized BUT auth attribute missing!")
                    supabase_client = None
            except asyncio.TimeoutError:
                logger.error("Global Supabase client initialization timed out!")
                supabase_client = None
            except Exception as e:
                logger.error(f"Failed to initialize global Supabase client: {e}", exc_info=True)
                supabase_client = None
        else:
            missing = [v for v, k in [("SUPABASE_URL", supabase_url), ("SUPABASE_KEY", supabase_key)] if not k]
            logger.error(f"Missing required Supabase env vars for global client: {', '.join(missing)}")
            supabase_client = None

        status = "Initialized" if supabase_client else "Failed"
        logger.info(f"Global Supabase client initialization attempt complete: {status}")

async def get_supabase() -> AsyncClient | None:
    """Gets the globally initialized Supabase client."""
    if supabase_client is None:
        logger.warning("get_supabase called but global client is None. Attempting initialization...")
        await initialize_shared_services()
    return supabase_client

# --- Initialize other shared components ---
monitoring_listener = None
try:
    MonitoringListenerImpl = get_impl(MonitoringListener, server_config.monitoring_listener_class)
    monitoring_listener = MonitoringListenerImpl.get_instance(config)
except Exception as e:
    logger.error(f"Failed MonitoringListener init: {e}", exc_info=True)

# --- Initialize ConversationManager with the Socket.IO server ---
conversation_manager = None
try:
    ConversationManagerImpl = get_impl(ConversationManager, server_config.conversation_manager_class) # type: ignore
    # Pass the already initialized sio instance
    conversation_manager = ConversationManagerImpl.get_instance(
        sio, config, file_store, server_config, monitoring_listener
    )
    logger.info("Successfully initialized ConversationManager with Socket.IO server")
except Exception as e:
    logger.error(f"Failed ConversationManager init: {e}", exc_info=True)

SettingsStoreImpl = None
try:
    SettingsStoreImpl = get_impl(SettingsStore, server_config.settings_store_class) # type: ignore
except Exception as e:
    logger.error(f"Failed SettingsStore impl get: {e}", exc_info=True)

ConversationStoreImpl = None
try:
    ConversationStoreImpl = get_impl(ConversationStore, server_config.conversation_store_class) # type: ignore
except Exception as e:
    logger.error(f"Failed ConversationStore impl get: {e}", exc_info=True)
'''

Fix 2: listen.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/listen.py
# Action: REPLACE
# Changes: [Updated Socket.IO initialization and import order]

import socketio

from openhands.server.app import app as base_app
from openhands.server.middleware import (
    AttachConversationMiddleware,
    CacheControlMiddleware,
    SupabaseAuthMiddleware,
    InMemoryRateLimiter,
    RateLimitMiddleware,
)
from openhands.server.static import SPAStaticFiles
from openhands.core.logger import openhands_logger as logger

# Import Socket.IO server instance from shared module
# This is critical - we now use the pre-initialized sio from shared.py 
# instead of creating a new one here
from openhands.server.shared import sio

# Add debug ping handler
@sio.event
async def debug_ping(sid, data):
    """Simple ping handler to test Socket.IO connection."""
    logger.info(f"Received ping from {sid}")
    return {"status": "ok", "message": "pong", "sid": sid}

# Mount static files
try:
    base_app.mount(
        '/', SPAStaticFiles(directory='./frontend/build', html=True), name='dist'
    )
    logger.info("Mounted static files from './frontend/build'")
except Exception as e:
    logger.error(f"Error mounting static files: {e}")

# Add middleware
base_app.add_middleware(CacheControlMiddleware)
base_app.add_middleware(
    RateLimitMiddleware,
    rate_limiter=InMemoryRateLimiter(
        requests=50,
        seconds=5
    )
)
base_app.add_middleware(SupabaseAuthMiddleware)
base_app.add_middleware(AttachConversationMiddleware)

# Import socket event handlers AFTER all setup is complete
from openhands.server import listen_socket  # noqa

# Create the ASGI application with Socket.IO
app = socketio.ASGIApp(
    sio, 
    other_asgi_app=base_app,
    socketio_path='/socket.io'
)

logger.info("ASGI application created with Socket.IO server mounted at /socket.io path")
'''
Fix 3: listen_socket.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/listen_socket.py
# Action: REPLACE
# Changes: [Fixed WebSocket connection handler and parameter passing]

from urllib.parse import parse_qs

from socketio.exceptions import ConnectionRefusedError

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
from openhands.server.shared import (
    SettingsStoreImpl,
    config,
    conversation_manager,
    sio,
)
from openhands.storage.conversation.conversation_validator import (
    ConversationValidatorImpl,
)


@sio.event
async def connect(connection_id: str, environ):
    """Handle WebSocket connection requests."""
    try:
        # Log connection attempt
        logger.info(f'sio:connect: {connection_id}')
        
        # Parse query parameters
        query_params = parse_qs(environ.get('QUERY_STRING', ''))
        latest_event_id = int(query_params.get('latest_event_id', [-1])[0])
        conversation_id = query_params.get('conversation_id', [None])[0]
        
        # Log query params (excluding sensitive data)
        safe_params = {k: v for k, v in query_params.items() if k != 'token'}
        logger.debug(f"Socket connection query params: {safe_params}")
        
        if not conversation_id:
            logger.error('No conversation_id in query params')
            raise ConnectionRefusedError('No conversation_id in query params')

        # Get user_id directly from query params if available
        user_id = query_params.get('user_id', [None])[0]
        
        # Fall back to traditional validation if user_id not in query
        if not user_id:
            logger.debug("No user_id in query params, attempting to validate from cookies")
            cookies_str = environ.get('HTTP_COOKIE', '')
            conversation_validator = ConversationValidatorImpl()
            validated_user_id, _ = await conversation_validator.validate(
                conversation_id, cookies_str
            )
            user_id = validated_user_id
            
        # Ensure we have a user_id
        if not user_id:
            logger.error('No user_id provided or validated')
            raise ConnectionRefusedError('User ID required')

        logger.info(f'Using user_id: {user_id} for connection to conversation: {conversation_id}')

        # Load user settings
        try:
            settings_store = await SettingsStoreImpl.get_instance(config, user_id)
            settings = await settings_store.load()

            if not settings:
                logger.error(f"Settings not found for user_id {user_id}")
                raise ConnectionRefusedError(
                    'Settings not found', {'msg_id': 'CONFIGURATION$SETTINGS_NOT_FOUND'}
                )
        except Exception as e:
            logger.error(f"Error loading settings: {e}")
            raise ConnectionRefusedError('Error loading user settings')

        # Join conversation with proper parameters
        try:
            # Pass exactly the parameters expected by join_conversation
            event_stream = await conversation_manager.join_conversation(
                conversation_id, connection_id, settings, user_id
            )
            
            if not event_stream:
                logger.error(f"Failed to get event stream for conversation {conversation_id}")
                raise ConnectionRefusedError('Failed to join conversation')
                
        except TypeError as e:
            # Detailed logging for method signature errors
            logger.error(f"Method signature error in join_conversation: {e}")
            raise ConnectionRefusedError(f'Server configuration error: {e}')
        except Exception as e:
            logger.error(f"Error joining conversation: {e}", exc_info=True)
            raise ConnectionRefusedError(f'Error joining conversation: {str(e)}')
            
        logger.info(
            f'Connected to conversation {conversation_id} with connection_id {connection_id}. Replaying event stream...'
        )
        
        # Event replay logic
        agent_state_changed = None
        async_stream = AsyncEventStreamWrapper(event_stream, latest_event_id + 1)
        events_replayed = 0
        
        async for event in async_stream:
            event_type = type(event).__name__
            logger.debug(f'oh_event: {event_type}')
            
            if isinstance(
                event,
                (NullAction, NullObservation, RecallAction, RecallObservation),
            ):
                continue
            elif isinstance(event, AgentStateChangedObservation):
                agent_state_changed = event
            else:
                await sio.emit('oh_event', event_to_dict(event), to=connection_id)
                events_replayed += 1
                
        # Send final agent state if available
        if agent_state_changed:
            await sio.emit('oh_event', event_to_dict(agent_state_changed), to=connection_id)
            events_replayed += 1
            
        logger.info(f'Finished replaying event stream. Sent {events_replayed} events for {conversation_id}')
        
    except ConnectionRefusedError:
        # Re-raise connection refused errors
        raise
    except Exception as e:
        # Log unexpected errors but provide a generic message to client
        import traceback
        error_trace = traceback.format_exc()
        logger.error(f"Unexpected error during connection: {str(e)}\n{error_trace}")
        raise ConnectionRefusedError('Internal server error during connection')


@sio.event
async def oh_user_action(connection_id: str, data: dict):
    """Handle user actions sent via WebSocket."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def oh_action(connection_id: str, data: dict):
    """Backward compatibility handler."""
    await conversation_manager.send_to_event_stream(connection_id, data)


@sio.event
async def disconnect(connection_id: str):
    """Handle WebSocket disconnection."""
    logger.info(f'sio:disconnect:{connection_id}')
    await conversation_manager.disconnect_from_session(connection_id)
'''
Fix 3: standalone_conversation_manager.py:-
'''

'''
Fix 4: Shared.py:-
'''

'''