# SIMPLIFIED TOOL DEFINITION - Remove instruction_type parameter

from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

_PLANNER_FOR_EXECUTOR_DESCRIPTION = """Delegates tasks to appropriate executor agents. Supports both comprehensive task delegation and simple continuation commands.

- Use 'general_executor' for project setup, infrastructure, or basic operations.
- Use 'Executor' for frontend/backend implementation.
- Set is_continuation=True for resuming previous work, False for new tasks.
- Use minimal context for continuations, comprehensive context for new tasks.

USAGE EXAMPLES:

For continuation after error:
{
  "task": "The design.md file issue has been resolved. Continue with building the UI components as originally planned.",
  "role": "Executor",
  "is_continuation": true,
  "context_flags": []
}

For simple continuation:
{
  "task": "Continue with current task",
  "role": "Executor", 
  "is_continuation": true,
  "context_flags": []
}

For new comprehensive task:
{
  "task": "## Task Description\\nImplement the foundational UI components...\\n\\n## Project Context\\n- **Project Path:** /workspace/project-management-app...",
  "role": "Executor",
  "is_continuation": false,
  "context_flags": ["frontend"]
}

For error resolution and continuation:
{
  "task": "Fix the missing design.md file access issue and continue with UI implementation",
  "role": "Executor",
  "is_continuation": true,
  "context_flags": []
}"""

Planner_For_ExecutorTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='For_Executor',
        description=_PLANNER_FOR_EXECUTOR_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'task': {
                    'type': 'string',
                    'description': (
                        'Task description - format automatically based on complexity:\n\n'
                        'FOR CONTINUATION COMMANDS:\n'
                        '[Direct instruction referencing previous context]\n'
                        'Examples: "Continue with UI implementation", "Resume building components", "Fix the design.md file access issue and continue"\n\n'
                        'FOR NEW COMPREHENSIVE TASKS:\n'
                        '## Task Description\n'
                        '[Detailed task instructions]\n\n'
                        '## Project Context\n'
                        '- **Project Path:** /workspace/path-to-project\n'
                        '- **Key Files:** [Important file paths]\n'
                        '- **Project Structure:** [Brief description]'
                    ),
                },
                'role': {
                    'type': 'string',
                    'description': 'The type of executor agent to delegate the task to.',
                    'enum': ['general_executor', 'Executor'],
                },
                'is_continuation': {
                    'type': 'boolean',
                    'description': 'True if this is continuing/resuming a previous task, False for new tasks. Continuation tasks use minimal context and reference previous work.',
                    'default': False
                },
                'context_flags': {
                    'type': 'array',
                    'description': '''Context types needed for this specific task. Select minimal necessary context to avoid redundancy:

FRAMEWORK CONTEXTS (use when doing framework-specific work):
- nextjs: Next.js routing, API routes, SSR/SSG, Next.js conventions
- react: React hooks, component patterns, React-specific features  
- vue: Vue composition API, directives, Vue-specific patterns

TASK CONTEXTS (use when performing specific operations):
- frontend: UI components, styling, client-side logic (generic frontend work)
- run_apps: Running development servers, testing, app execution

OPTIMIZATION RULES:
- If project already exists, choose context for the WORK being done, not the project type
- Don't repeat framework context across phases
- Use 'frontend' for generic UI work, framework context only for framework-specific features
- Combine contexts only when task truly spans domains

EXAMPLES:
- Building component in existing Next.js app → ['frontend'] 
- Adding Next.js API routes → ['nextjs']
- Creating new Next.js project → ['nextjs']
- Styling fixes in any framework → ['frontend']
- Full-stack feature with testing → ['frontend', 'run_apps']''',

                    'items': {
                        'type': 'string',
                        'enum': [
                            # Technical Domains
                            'frontend',
                            # 'backend', 
                            # 'database',
                            # 'api',
                            # 'infrastructure',
                            # 'devops',
                            # 'testing',
                            # 'documentation',
                            
                            # Tasks
                            'run_apps',
                            # # Frontend Specific
                            # 'react',
                            # 'vue',
                            # 'angular',
                            'nextjs',
                            # 'styling',
                            # 'responsive',
                            # 'accessibility',
                            
                            # # Backend Specific
                            # 'nodejs',
                            # 'python',
                            # 'java',
                            # 'golang',
                            # 'microservices',
                            # 'serverless',
                            
                            # # Database Specific
                            # 'sql',
                            # 'nosql',
                            # 'mongodb',
                            # 'postgresql',
                            # 'redis',
                            # 'migrations',
                            
                            # # API & Integration
                            # 'rest_api',
                            # 'graphql',
                            # 'websocket',
                            # 'third_party_integration',
                            # 'oauth',
                            # 'payment_integration',
                            
                            # # Security & Auth
                            # 'authentication',
                            # 'authorization',
                            # 'security',
                            # 'encryption',
                            # 'jwt',
                            
                            # # Performance & Optimization
                            # 'performance',
                            # 'caching',
                            # 'optimization',
                            # 'scalability',
                            
                            # # Cloud & Deployment
                            # 'aws',
                            # 'azure',
                            # 'gcp',
                            # 'docker',
                            # 'kubernetes',
                            # 'ci_cd',
                            
                            # # Mobile & Cross-platform
                            # 'mobile',
                            # 'pwa',
                            # 'electron',
                            # 'react_native',
                            
                            # # Data Processing
                            # 'data_processing',
                            # 'etl',
                            # 'real_time',
                            # 'batch_processing',
                            
                            # # Special Contexts
                            # 'refactoring',
                            # 'debugging',
                            # 'error_handling',
                            # 'logging',
                            # 'monitoring'
                        ]
                    },
                    'minItems': 0,
                    'maxItems': 10
                },
                # 'phase_number': {
                #     'type': 'integer',
                #     'description': 'The phase number in the implementation plan this task belongs to.',
                # },
                # 'reasoning_level': {
                #     'type': 'string',
                #     'description': 'The level of reasoning complexity required. Use "Low" for simple continuation commands.',
                #     'enum': ['Low', 'Medium', 'High'],
                # },
                # 'dependencies': {
                #     'type': 'array',
                #     'description': 'List of phase numbers that must be completed before this task can begin.',
                #     'items': {
                #         'type': 'integer'
                #     }
                # },
                # 'verification_criteria': {
                #     'type': 'string',
                #     'description': 'Specific tests or checks to verify successful completion.',
                # },
            },
            'required': ['task', 'role'],
        },
    ),
)