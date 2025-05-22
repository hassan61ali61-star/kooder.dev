services:
  reverse-proxy:
    image: nginx:latest
    network_mode: host
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - kooder
  kooder:
    # build:
    #   context: ./
    #   dockerfile: ./containers/app/Dockerfile
    image: ahmedatefabdelaziz62054/atef_hands:1.0
    container_name: kooder-app
    environment:
      SANDBOX_RUNTIME_CONTAINER_IMAGE: ${SANDBOX_RUNTIME_CONTAINER_IMAGE:-docker.all-hands.dev/all-hands-ai/runtime:0.29-nikolaik}
      #- SANDBOX_USER_ID=${SANDBOX_USER_ID:-1234} # enable this only if you want a specific non-root sandbox user but you will have to manually adjust permissions of openhands-state for this user
      # WORKSPACE_MOUNT_PATH: ${WORKSPACE_BASE:-$PWD/workspace}
      GITHUB_APP_CLIENT_ID: 'Ov23lizmwDn6OnQIRQLY'
      # Supabase Credentials
      SUPABASE_URL: "https://itfmemhnvkilnfqdmaye.supabase.co"
      SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0Zm1lbWhudmtpbG5mcWRtYXllIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyMjAxNzY0OCwiZXhwIjoyMDM3NTkzNjQ4fQ.Di9NYjxF-eVBJ-7h5oE7f3LkH9afqvdowyNTT6lkFxg'
      SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0Zm1lbWhudmtpbG5mcWRtYXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjIwMTc2NDgsImV4cCI6MjAzNzU5MzY0OH0.KEXgWSNZ2mj5RGwxPMZrHayYx6FzYtBg0S6WL2vpxLs'
      # AWS Credentials
      AWS_ACCESS_KEY_ID: "AKIA4MTWJ7NM4TG4XLXX"
      AWS_SECRET_ACCESS_KEY: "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"
      AWS_S3_ENDPOINT: "https://s3.eu-west-3.amazonaws.com"
      AWS_S3_SECURE: "true"
      AWS_S3_BUCKET: "testkooder"
      AWS_REGION: "eu-west-3"
      # APP MODE
      APP_MODE: "oss"
      # Domain
      MY_DOMAIN: "https://kooder.dev"
      # Logging
      # DEBUG: "true"
      LOG_TO_FILE: "true"
      # LLM API
      GOOGLE_API_KEY: "AIzaSyCrmXCIjgNw56kIsdSa0fCwHJScWTCnmXI"
    ports:                 # ← NEW
      - "3000:3000"
    extra_hosts:
      - "host.docker.internal:host-gateway"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - ~/.openhands-state:/.openhands-state
      - ${WORKSPACE_BASE:-$PWD/workspace}:/opt/workspace_base
    pull_policy: build
    stdin_open: true
    tty: true