Now, my system not only support one agent with one llm, User now has ability to set llm for every agent and I want to handle the remaing part to set llms to their agents as the user did I want you to help me in what needed to be adjusted.

First I don't want you to start adjust code I want you to start to see if you have all the files or you need more files to not make your adjustments cause errors.

Second, In the future i'll have paid users that i'll use my own model for their task and non-paid users they will use their apis for the model they want to use, Put this in your mind to not adjust code in a way that make it hard in the future.

# Files:-
## openhands\server\shared.py:-
'''

'''
## openhands\server\settings.py:-
'''

'''
## openhands\storage\settings\supabase_settings_store.py:-
'''

'''
## openhands\server\session\session.py:-
'''

'''
## openhands\agenthub\kooder\function_calling.py:-
'''

'''
## openhands\events\action\agent.py:-
'''
@dataclass
class AgentDelegateAction(Action):
    agent: str
    inputs: dict
    role: str | None = None  # Optional role name when an agent exposes multiple roles
    model: str = 'kimi_k2_model'  # Model to use for the delegate agent, defaults to 
    thought: str = ''
    action: str = ActionType.DELEGATE

    @property
    def message(self) -> str:
        return f"I'm asking {self.agent} for help with this task using {self.model} model."


'''
## :-
'''

'''
## :-
'''

'''
## :-
'''

'''