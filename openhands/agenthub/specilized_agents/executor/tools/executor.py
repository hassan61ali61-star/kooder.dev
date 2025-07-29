from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# For_Executor Tool
For_ExecutorTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='For_Executor',
        description='Delegates infrastructure and execution tasks to General_Executor agent.',
        parameters={
            'type': 'object',
            'properties': {
                'context_flags': {
                    'type': 'array',
                    'description': '''Multiple context types needed for this task. System will inject relevant context for each flag. Choose flags that match your task requirements:

TASK TYPES:
- run_apps: Use when task involves running, starting, or managing applications
- debugging: Use for debugging and troubleshooting issues
- refactoring: Use for code refactoring and restructuring
- testing: Use for testing strategies, test writing, quality assurance

FRONTEND DEVELOPMENT:
- frontend: Use for frontend development, UI components, client-side logic
- react: Use for React.js specific development and patterns
- vue: Use for Vue.js specific development and patterns
- angular: Use for Angular specific development and patterns
- nextjs: Use for Next.js specific development and patterns
- styling: Use for CSS, styling, design system implementation
- responsive: Use for responsive design, mobile-first development
- accessibility: Use for accessibility features, WCAG compliance

BACKEND DEVELOPMENT:
- backend: Use for backend development, server-side logic, APIs
- nodejs: Use for Node.js backend development and patterns
- python: Use for Python development, Django, Flask patterns
- java: Use for Java development, Spring Boot patterns
- golang: Use for Go language development patterns
- microservices: Use for microservices architecture and patterns
- serverless: Use for serverless functions, lambda development

DATABASE & DATA:
- database: Use for database operations, queries, schema management
- sql: Use for SQL database operations and queries
- nosql: Use for NoSQL database operations and patterns
- mongodb: Use for MongoDB specific operations and patterns
- postgresql: Use for PostgreSQL specific operations and patterns
- redis: Use for Redis caching and session management
- migrations: Use for database migrations and schema changes
- data_processing: Use for data processing and ETL operations
- etl: Use for Extract, Transform, Load operations
- real_time: Use for real-time data processing
- batch_processing: Use for batch processing systems

API & INTEGRATION:
- api: Use for API development, integration, or consumption
- rest_api: Use for REST API development and consumption
- graphql: Use for GraphQL API development and queries
- websocket: Use for WebSocket real-time communication
- third_party_integration: Use for integrating with external APIs and services

SECURITY & AUTH:
- authentication: Use for user authentication systems
- authorization: Use for authorization and permission systems
- security: Use for security implementations and best practices
- encryption: Use for data encryption and security measures
- jwt: Use for JWT token management and validation
- oauth: Use for OAuth authentication and authorization
- payment_integration: Use for payment gateway integration

PERFORMANCE & OPTIMIZATION:
- performance: Use for performance optimization and tuning
- caching: Use for caching strategies and implementation
- optimization: Use for code and system optimization
- scalability: Use for scalability planning and implementation

CLOUD & DEPLOYMENT:
- infrastructure: Use for infrastructure setup, configuration, deployment
- devops: Use for CI/CD, deployment pipelines, automation
- aws: Use for AWS cloud services and deployment
- azure: Use for Azure cloud services and deployment
- gcp: Use for Google Cloud Platform services
- docker: Use for Docker containerization
- kubernetes: Use for Kubernetes orchestration
- ci_cd: Use for CI/CD pipeline setup and management

MOBILE & CROSS-PLATFORM:
- mobile: Use for mobile app development
- pwa: Use for Progressive Web App development
- electron: Use for Electron desktop app development
- react_native: Use for React Native mobile development

MONITORING & MAINTENANCE:
- error_handling: Use for error handling and recovery
- logging: Use for logging systems and monitoring
- monitoring: Use for system monitoring and alerting
- documentation: Use for documentation creation, updates, or management''',
                    'items': {
                        'type': 'string',
                        'enum': [
                            # Technical Domains
                            # 'frontend',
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
                            # 'nextjs',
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
                'task': {
                    'type': 'string',
                    'description': 'Task description including project path and any specific requirements'
                }
            },
            'required': ['task'],
        },
    ),
)




# 'description': '''Multiple context types needed for this task. System will inject relevant context for each flag. Choose flags that match your task requirements:

# TASK TYPES:
# - run_apps: Use when task involves running, starting, or managing applications
# - debugging: Use for debugging and troubleshooting issues
# - refactoring: Use for code refactoring and restructuring
# - testing: Use for testing strategies, test writing, quality assurance

# FRONTEND DEVELOPMENT:
# - frontend: Use for frontend development, UI components, client-side logic
# - react: Use for React.js specific development and patterns
# - vue: Use for Vue.js specific development and patterns
# - angular: Use for Angular specific development and patterns
# - nextjs: Use for Next.js specific development and patterns
# - styling: Use for CSS, styling, design system implementation
# - responsive: Use for responsive design, mobile-first development
# - accessibility: Use for accessibility features, WCAG compliance

# BACKEND DEVELOPMENT:
# - backend: Use for backend development, server-side logic, APIs
# - nodejs: Use for Node.js backend development and patterns
# - python: Use for Python development, Django, Flask patterns
# - java: Use for Java development, Spring Boot patterns
# - golang: Use for Go language development patterns
# - microservices: Use for microservices architecture and patterns
# - serverless: Use for serverless functions, lambda development

# DATABASE & DATA:
# - database: Use for database operations, queries, schema management
# - sql: Use for SQL database operations and queries
# - nosql: Use for NoSQL database operations and patterns
# - mongodb: Use for MongoDB specific operations and patterns
# - postgresql: Use for PostgreSQL specific operations and patterns
# - redis: Use for Redis caching and session management
# - migrations: Use for database migrations and schema changes
# - data_processing: Use for data processing and ETL operations
# - etl: Use for Extract, Transform, Load operations
# - real_time: Use for real-time data processing
# - batch_processing: Use for batch processing systems

# API & INTEGRATION:
# - api: Use for API development, integration, or consumption
# - rest_api: Use for REST API development and consumption
# - graphql: Use for GraphQL API development and queries
# - websocket: Use for WebSocket real-time communication
# - third_party_integration: Use for integrating with external APIs and services

# SECURITY & AUTH:
# - authentication: Use for user authentication systems
# - authorization: Use for authorization and permission systems
# - security: Use for security implementations and best practices
# - encryption: Use for data encryption and security measures
# - jwt: Use for JWT token management and validation
# - oauth: Use for OAuth authentication and authorization
# - payment_integration: Use for payment gateway integration

# PERFORMANCE & OPTIMIZATION:
# - performance: Use for performance optimization and tuning
# - caching: Use for caching strategies and implementation
# - optimization: Use for code and system optimization
# - scalability: Use for scalability planning and implementation

# CLOUD & DEPLOYMENT:
# - infrastructure: Use for infrastructure setup, configuration, deployment
# - devops: Use for CI/CD, deployment pipelines, automation
# - aws: Use for AWS cloud services and deployment
# - azure: Use for Azure cloud services and deployment
# - gcp: Use for Google Cloud Platform services
# - docker: Use for Docker containerization
# - kubernetes: Use for Kubernetes orchestration
# - ci_cd: Use for CI/CD pipeline setup and management

# MOBILE & CROSS-PLATFORM:
# - mobile: Use for mobile app development
# - pwa: Use for Progressive Web App development
# - electron: Use for Electron desktop app development
# - react_native: Use for React Native mobile development

# MONITORING & MAINTENANCE:
# - error_handling: Use for error handling and recovery
# - logging: Use for logging systems and monitoring
# - monitoring: Use for system monitoring and alerting
# - documentation: Use for documentation creation, updates, or management''',