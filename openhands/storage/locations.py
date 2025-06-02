# /* FILE STATUS: COMPLETE
#  * Path: openhands/storage/locations.py
#  * Action: REPLACE
#  */
CONVERSATION_BASE_DIR = 'sessions'


def get_conversation_dir(sid: str, user_id: str | None) -> str:
    """
    Returns the base directory for a conversation.
    Path structure:
    - users/{user_id}/conversations/{sid}/  (if user_id is provided)
    - sessions/{sid}/                       (if user_id is None)
    """
    if user_id:
        return f'users/{user_id}/conversations/{sid}/'
    else:
        return f'{CONVERSATION_BASE_DIR}/{sid}/'


def get_conversation_events_dir(sid: str, user_id: str | None, agent_name: str | None = None) -> str:
    """
    Returns the directory for events within a conversation, potentially agent-specific.
    Path structure examples:
    - users/{user_id}/conversations/{sid}/{agent_name}/events/ (user-specific, agent-specific)
    - users/{user_id}/conversations/{sid}/events/           (user-specific, shared)
    - sessions/{sid}/{agent_name}/events/                   (global, agent-specific)
    - sessions/{sid}/events/                               (global, shared)
    """
    base_dir = get_conversation_dir(sid, user_id)
    if agent_name:
        return f'{base_dir}{agent_name}/events/'
    return f'{base_dir}events/'


def get_conversation_event_filename(
    sid: str, id: int, user_id: str | None, agent_name: str | None = None
) -> str:
    """
    Returns the full path to an event file, potentially agent-specific.
    """
    events_dir = get_conversation_events_dir(sid, user_id, agent_name)
    return f'{events_dir}{id}.json'


def get_conversation_metadata_filename(sid: str, user_id: str | None) -> str:
    """
    Returns the full path to the conversation metadata file.
    This remains at the session level, not agent-specific.
    """
    return f'{get_conversation_dir(sid, user_id)}metadata.json'


def get_conversation_init_data_filename(sid: str, user_id: str | None) -> str:
    """
    Returns the full path to the conversation initialization data file.
    This remains at the session level.
    """
    return f'{get_conversation_dir(sid, user_id)}init.json'


def get_conversation_agent_state_filename(sid: str, user_id: str | None) -> str:
    """
    Returns the full path to the agent state pickle file.
    This remains at the session level for now.
    If agent-specific state persistence is needed later, this function would also
    need to accept an agent_name.
    """
    return f'{get_conversation_dir(sid, user_id)}agent_state.pkl'