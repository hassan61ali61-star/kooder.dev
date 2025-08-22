"""
Agent-specific in-context learning examples for non-function calling models.
Each agent has its own example that demonstrates how to use its tools.
"""

from typing import Dict, Optional

# ============== KOODERАГЕНТ EXAMPLE ==============
GENERAL_EXECUTOR_AGENT_IN_CONTEXT_EXAMPLE = """
Here's a running example of how to perform a task with the provided tools.

--------------------- START OF EXAMPLE ---------------------

USER: Create a REST API with Flask that has endpoints for user management.

A: I'll create a Flask REST API with user management endpoints. Let me start by checking the current directory:

<function=execute_bash>
<parameter=command>pwd && ls</parameter>
</function>

USER: EXECUTION RESULT of [execute_bash]:
/workspace

A: Now I'll create the Flask application with user management endpoints:

<function=str_replace_editor>
<parameter=command>create</parameter>
<parameter=path>/workspace/app.py</parameter>
<parameter=file_text>
from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

# Simple file-based storage
USERS_FILE = 'users.json'

def load_users():
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)

@app.route('/api/users', methods=['GET'])
def get_users():
    users = load_users()
    return jsonify(list(users.values()))

@app.route('/api/users/<user_id>', methods=['GET'])
def get_user(user_id):
    users = load_users()
    if user_id in users:
        return jsonify(users[user_id])
    return jsonify({'error': 'User not found'}), 404

@app.route('/api/users', methods=['POST'])
def create_user():
    data = request.json
    users = load_users()
    user_id = str(len(users) + 1)
    users[user_id] = {
        'id': user_id,
        'name': data.get('name'),
        'email': data.get('email')
    }
    save_users(users)
    return jsonify(users[user_id]), 201

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
</parameter>
</function>

USER: EXECUTION RESULT of [str_replace_editor]:
File created successfully at: /workspace/app.py

A: Now let me check if we need any API configuration:

<function=Request_API_Values>
<parameter=instructions>If you need to configure API keys or authentication for this service, please provide them. Otherwise, leave blank.</parameter>
<parameter=required_values>["API_KEY", "SECRET_KEY"]</parameter>
</function>

USER: EXECUTION RESULT of [Request_API_Values]:
{"API_KEY": "", "SECRET_KEY": ""}

A: Good, no API keys needed. Let me install Flask and run the server:

<function=execute_bash>
<parameter=command>pip install flask flask-cors && python app.py > server.log 2>&1 &</parameter>
</function>

USER: EXECUTION RESULT of [execute_bash]:
Successfully installed flask-3.0.3 flask-cors-4.0.0
[1] 125

A: Perfect! The API is now running. Let me complete the task:

<function=finish>
<parameter=message>## Task Outcome
Successfully created a Flask REST API with user management endpoints.

## Application Status
- Running on http://localhost:5000
- Process ID: 125

## API Endpoints
- GET /api/users - List all users
- POST /api/users - Create new user
- GET /api/users/<id> - Get specific user</parameter>
</function>

--------------------- END OF EXAMPLE ---------------------

Do NOT assume the environment is the same as in the example above.

--------------------- NEW TASK DESCRIPTION ---------------------
""".lstrip()

# ============== EXECUTOR AGENT EXAMPLE ==============
EXECUTOR_AGENT_IN_CONTEXT_EXAMPLE = """
Here's a running example of how to perform a task with the provided tools.

--------------------- START OF EXAMPLE ---------------------

USER: Fix the bug in the Python script that's causing a division by zero error.

A: I'll help you fix the division by zero error. Let me first examine the code:

<function=str_replace_editor>
<parameter=command>view</parameter>
<parameter=path>/workspace</parameter>
</function>

USER: EXECUTION RESULT of [str_replace_editor]:
/workspace/
├── calculator.py
└── test.py

A: Let me look at the calculator.py file:

<function=str_replace_editor>
<parameter=command>view</parameter>
<parameter=path>/workspace/calculator.py</parameter>
</function>

USER: EXECUTION RESULT of [str_replace_editor]:
1  def divide(a, b):
2      result = a / b
3      return result
4  
5  def calculate_average(numbers):
6      total = sum(numbers)
7      count = len(numbers)
8      return divide(total, count)

A: I found the issue. Let me fix the division by zero error:

<function=str_replace_editor>
<parameter=command>str_replace</parameter>
<parameter=path>/workspace/calculator.py</parameter>
<parameter=old_str>def divide(a, b):
    result = a / b
    return result</parameter>
<parameter=new_str>def divide(a, b):
    if b == 0:
        raise ValueError("Cannot divide by zero")
    result = a / b
    return result</parameter>
</function>

USER: EXECUTION RESULT of [str_replace_editor]:
The file /workspace/calculator.py has been edited successfully.

A: Let me test the fix:

<function=execute_bash>
<parameter=command>python3 -c "from calculator import divide; print(divide(10, 2)); print(divide(10, 0))"</parameter>
</function>

USER: EXECUTION RESULT of [execute_bash]:
5.0
Traceback (most recent call last):
  File "<string>", line 1, in <module>
  File "/workspace/calculator.py", line 3, in divide
    raise ValueError("Cannot divide by zero")
ValueError: Cannot divide by zero

A: Good! The fix is working. Let me complete the task:

<function=finish>
<parameter=message>## Task Outcome
Successfully fixed the division by zero bug in calculator.py

## Files Affected
- /workspace/calculator.py - Added error handling for division by zero</parameter>
</function>

--------------------- END OF EXAMPLE ---------------------

Do NOT assume the environment is the same as in the example above.

--------------------- NEW TASK DESCRIPTION ---------------------
""".lstrip()

# ============== REGISTRY ==============
# Map agent names to their in-context learning examples
AGENT_IN_CONTEXT_EXAMPLES: Dict[str, Optional[str]] = {
    "KooderAgent": None,
    "ExecutorAgent": None,
    "Designer": None,  # Will use default
    "GeneralExecutorAgent": GENERAL_EXECUTOR_AGENT_IN_CONTEXT_EXAMPLE,  # Will use default
    "CodeSeekerAgent": None,  # Will use default
}

def get_in_context_example_for_agent(agent_name: str) -> Optional[str]:
    """
    Get the in-context learning example prefix for a specific agent.
    Returns None if the agent should use the default example.
    """
    return AGENT_IN_CONTEXT_EXAMPLES.get(agent_name)