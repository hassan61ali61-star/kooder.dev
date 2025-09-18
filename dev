#!/bin/bash

# Simple development script for Kooder with frontend hot-reload

# Detect which docker compose command to use
if docker compose version &> /dev/null 2>&1; then
    DOCKER_COMPOSE="docker compose"
elif command -v docker-compose &> /dev/null 2>&1; then
    DOCKER_COMPOSE="docker-compose"
else
    echo "Error: Neither 'docker compose' nor 'docker-compose' found!"
    echo "Please ensure Docker Desktop is installed and WSL integration is enabled."
    echo "Visit: https://docs.docker.com/desktop/wsl/"
    exit 1
fi

echo "Using: $DOCKER_COMPOSE"

case "$1" in
  start)
    echo "Starting Kooder with frontend hot-reload..."
    echo "Backend will be available at: http://localhost:3000"
    echo "Frontend dev server will be at: http://localhost:3001"
    $DOCKER_COMPOSE -f docker-compose.dev.yml up --build
    ;;
  
  start-detached)
    echo "Starting Kooder in background..."
    echo "Backend: http://localhost:3000"
    echo "Frontend: http://localhost:3001"
    $DOCKER_COMPOSE -f docker-compose.dev.yml up -d --build
    ;;
  
  start-backend-only)
    echo "Starting only backend service..."
    $DOCKER_COMPOSE -f docker-compose.dev.yml up --build kooder
    ;;
  
  rebuild)
    echo "Rebuilding and starting all services..."
    $DOCKER_COMPOSE -f docker-compose.dev.yml build --no-cache
    $DOCKER_COMPOSE -f docker-compose.dev.yml up
    ;;
  
  stop)
    echo "Stopping all services..."
    $DOCKER_COMPOSE -f docker-compose.dev.yml down
    ;;
  
  logs)
    if [ -z "$2" ]; then
      echo "Showing all logs..."
      $DOCKER_COMPOSE -f docker-compose.dev.yml logs -f
    else
      echo "Showing logs for $2..."
      $DOCKER_COMPOSE -f docker-compose.dev.yml logs -f $2
    fi
    ;;
  
  shell)
    if [ "$2" == "frontend" ]; then
      echo "Opening shell in frontend container..."
      $DOCKER_COMPOSE -f docker-compose.dev.yml exec frontend-dev /bin/bash
    else
      echo "Opening shell in backend container..."
      $DOCKER_COMPOSE -f docker-compose.dev.yml exec kooder /bin/bash
    fi
    ;;
  
  clean)
    echo "Cleaning up containers and volumes..."
    $DOCKER_COMPOSE -f docker-compose.dev.yml down -v
    ;;
  
  status)
    echo "Service status:"
    $DOCKER_COMPOSE -f docker-compose.dev.yml ps
    ;;
  
  *)
    echo "Usage: ./dev.sh {start|start-detached|start-backend-only|rebuild|stop|logs|shell|clean|status}"
    echo ""
    echo "  start               - Start all services with hot-reload"
    echo "  start-detached      - Start all services in background"
    echo "  start-backend-only  - Start only backend (if running frontend locally)"
    echo "  rebuild             - Rebuild images and start"
    echo "  stop                - Stop all containers"
    echo "  logs [service]      - Show logs (optionally for specific service)"
    echo "  shell [frontend]    - Open bash shell (backend default, or frontend)"
    echo "  clean               - Stop and remove volumes"
    echo "  status              - Show service status"
    echo ""
    echo "Services:"
    echo "  - Backend API: http://localhost:3000"
    echo "  - Frontend Dev: http://localhost:3001 (with hot-reload)"
    exit 1
    ;;
esac