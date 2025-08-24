# SIMPLIFIED TOOL DEFINITION - Remove instruction_type parameter

from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

_PLANNER_FOR_EXECUTOR_DESCRIPTION = """Delegates implementation tasks to specialized executor agents.

STRICT EXECUTOR SEPARATION:

General_Executor (INFRASTRUCTURE ONLY):
✅ ALLOWED:
- Package installation (npm install, pip install)
- Project initialization (create-next-app, npm init)
- Environment configuration (.env files)
- Database schema and migrations
- API service configuration
- Backend utilities and helpers

❌ FORBIDDEN (send to Executor):
- ANY routing (even "basic routing setup")
- ANY layouts (layout.tsx, layout.jsx)
- ANY components (even "foundation components")
- ANY pages or views
- ANY styling (CSS, Tailwind)
- ANY JSX/TSX/HTML files
- References to design.md

Executor (ALL UI AND FRONTEND):
✅ HANDLES:
- ALL routing and navigation
- ALL layout components
- ALL UI components and pages
- ALL styling and themes
- ALL frontend logic
- ALL user interactions
- ANY file containing JSX/TSX/HTML

CONTINUATION HANDLING:
- is_continuation=true for resuming previous work
- Minimal context for continuations
- Reference previous work in task description

TASK FORMAT EXAMPLES:

New comprehensive task:
"## Task Description
[Detailed implementation instructions]

## Project Context  
- **Project Path:** /workspace/project
- **Design Reference:** design.md (if UI work)
- **Key Files:** [relevant paths]"

Simple continuation:
"Continue with current implementation"

Error recovery:
"Fix [specific issue] and continue with [task]"

CRITICAL RULES:
- Never send UI work to General_Executor
- Routing/layouts ALWAYS go to Executor
- Check executor type before each delegation
- Include design.md reference for ALL UI work
"""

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
                        'Task description with THREE formats:\n\n'
                        '1. BATCH EXECUTION (standard for multi-phase):\n'
                        '"Check the task_tracker for all phases with your role name [General_Executor] or [Executor] in the title and execute them sequentially. '
                        'Filter tasks by title prefix, update status after completing each phase. '
                        'Project path: [path]. [Include design.md reference if UI work]"\n\n'
                        '2. SINGLE TASK (no tracking needed):\n'
                        '"[Specific implementation instructions]"\n\n'
                        '3. CONTINUATION:\n'
                        '"Continue with current implementation"\n\n'
                        'For batch execution, executors will:\n'
                        '- Read task_tracker and filter for titles starting with their role tag\n'
                        '- [General_Executor] looks for titles starting with "[General_Executor]"\n'
                        '- [Executor] looks for titles starting with "[Executor]"\n'
                        '- Execute only their tagged phases in order\n'
                        '- Update status after each completion\n'
                        '- Return summary when all assigned work complete'
                    ),
                },
                'role': {
                    'type': 'string',
                    'description': 'The type of executor agent to delegate the task to.',
                    'enum': ['General_Executor', 'Executor'],
                },
                'is_continuation': {
                    'type': 'boolean',
                    'description': 'True if this is continuing/resuming a previous task, False for new tasks. Continuation tasks use minimal context and reference previous work.',
                    'default': False
                },
#                 'context_flags': {
#                     'type': 'array',
#                     'description': '''Context types needed for this specific task. Select minimal necessary context to avoid redundancy:

# FRAMEWORK CONTEXTS (use when doing framework-specific work):
# - nextjs: Next.js routing, API routes, SSR/SSG, Next.js conventions
# - react: React hooks, component patterns, React-specific features  
# - vue: Vue composition API, directives, Vue-specific patterns

# TASK CONTEXTS (use when performing specific operations):
# - frontend: UI components, styling, client-side logic (generic frontend work)
# - run_apps: Running development servers, testing, app execution

# OPTIMIZATION RULES:
# - If project already exists, choose context for the WORK being done, not the project type
# - Don't repeat framework context across phases
# - Use 'frontend' for generic UI work, framework context only for framework-specific features
# - Combine contexts only when task truly spans domains

# EXAMPLES:
# - Building component in existing Next.js app → ['frontend'] 
# - Adding Next.js API routes → ['nextjs']
# - Creating new Next.js project → ['nextjs']
# - Styling fixes in any framework → ['frontend']
# - Full-stack feature with testing → ['frontend', 'run_apps']''',

#                     'items': {
#                         'type': 'string',
#                         'enum': [
#                             # Technical Domains
#                             'frontend',
#                             # 'backend', 
#                             # 'database',
#                             # 'api',
#                             # 'infrastructure',
#                             # 'devops',
#                             # 'testing',
#                             # 'documentation',
                            
#                             # Tasks
#                             # 'run_apps',
#                             # # Frontend Specific
#                             # 'react',
#                             # 'vue',
#                             # 'angular',
#                             # 'nextjs',
#                             # 'styling',
#                             # 'responsive',
#                             # 'accessibility',
                            
#                             # # Backend Specific
#                             # 'nodejs',
#                             # 'python',
#                             # 'java',
#                             # 'golang',
#                             # 'microservices',
#                             # 'serverless',
                            
#                             # # Database Specific
#                             # 'sql',
#                             # 'nosql',
#                             # 'mongodb',
#                             # 'postgresql',
#                             # 'redis',
#                             # 'migrations',
                            
#                             # # API & Integration
#                             # 'rest_api',
#                             # 'graphql',
#                             # 'websocket',
#                             # 'third_party_integration',
#                             # 'oauth',
#                             # 'payment_integration',
                            
#                             # # Security & Auth
#                             # 'authentication',
#                             # 'authorization',
#                             # 'security',
#                             # 'encryption',
#                             # 'jwt',
                            
#                             # # Performance & Optimization
#                             # 'performance',
#                             # 'caching',
#                             # 'optimization',
#                             # 'scalability',
                            
#                             # # Cloud & Deployment
#                             # 'aws',
#                             # 'azure',
#                             # 'gcp',
#                             # 'docker',
#                             # 'kubernetes',
#                             # 'ci_cd',
                            
#                             # # Mobile & Cross-platform
#                             # 'mobile',
#                             # 'pwa',
#                             # 'electron',
#                             # 'react_native',
                            
#                             # # Data Processing
#                             # 'data_processing',
#                             # 'etl',
#                             # 'real_time',
#                             # 'batch_processing',
                            
#                             # # Special Contexts
#                             # 'refactoring',
#                             # 'debugging',
#                             # 'error_handling',
#                             # 'logging',
#                             # 'monitoring'
#                         ]
#                     },
#                     'minItems': 0,
#                     'maxItems': 10
#                 },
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

# _PLANNER_FOR_EXECUTOR_DESCRIPTION = """Delegates tasks to appropriate executor agents. 

# STRICT EXECUTOR SEPARATION:
# - General_Executor: ONLY setup/config/infrastructure (packages, env, database schema)
# - Executor: ALL UI work including routing, layouts, components, pages, styling

# CRITICAL RULES:
# - "Basic routing and layout" = UI work = ALWAYS Executor (NEVER General_Executor)
# - ANY file with JSX/TSX/HTML/CSS = Executor
# - Routing setup (even initial) = Executor
# - Layout files (even basic) = Executor

# ROLE GUIDELINES:
# - Use 'General_Executor' for: npm init, package installation, .env setup, database schema, API config
# - Use 'Executor' for: ALL routing, ALL layouts, ALL components, ALL pages, ALL styling
# - NEVER send design.md or UI specs to General_Executor
# - NEVER include routing/layout in Phase 1 setup tasks

# USAGE EXAMPLES:

# For continuation after error:
# {
#   "task": "The design.md file issue has been resolved. Continue with building the UI components as originally planned.",
#   "role": "Executor",
#   "is_continuation": true,
#   "context_flags": []
# }

# For simple continuation:
# {
#   "task": "Continue with current task",
#   "role": "Executor", 
#   "is_continuation": true,
#   "context_flags": []
# }

# For new comprehensive task:
# {
#   "task": "## Task Description\\nImplement the foundational UI components...\\n\\n## Project Context\\n- **Project Path:** /workspace/project-management-app...",
#   "role": "Executor",
#   "is_continuation": false,
#   "context_flags": ["frontend"]
# }

# For error resolution and continuation:
# {
#   "task": "Fix the missing design.md file access issue and continue with UI implementation",
#   "role": "Executor",
#   "is_continuation": true,
#   "context_flags": []
# }"""