#!/bin/bash

# Deployment script for Augment UI Sandbox
# Usage: ./deploy-vm.sh [IMAGE_TAG]

set -e

# Configuration
PROJECT_ID="augment-01"
GCR_REGISTRY="gcr.io"
IMAGE_NAME="augment-sandbox-ui"
CONTAINER_NAME="augment-sandbox-ui"
DEFAULT_TAG="sandbox-latest"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

print_error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1"
}

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   print_error "This script must be run as root (use sudo)"
   exit 1
fi

# Get image tag from argument or use default
IMAGE_TAG=${1:-$DEFAULT_TAG}
FULL_IMAGE="${GCR_REGISTRY}/${PROJECT_ID}/${IMAGE_NAME}:${IMAGE_TAG}"

print_status "Starting deployment of Augment UI..."
print_status "Image: ${FULL_IMAGE}"

# Pull the new image
print_status "Pulling Docker image..."
if ! docker pull "${FULL_IMAGE}"; then
    print_error "Failed to pull Docker image"
    exit 1
fi

# Stop and remove existing container if it exists
print_status "Stopping existing container (if any)..."
docker stop ${CONTAINER_NAME} 2>/dev/null || true
docker rm ${CONTAINER_NAME} 2>/dev/null || true

# Ensure sandbox network exists
print_status "Ensuring Docker network exists..."
docker network create sandbox-network 2>/dev/null || true

# Run the new container
print_status "Starting new container..."
docker run -d \
    --name ${CONTAINER_NAME} \
    --restart unless-stopped \
    --network sandbox-network \
    -p 3000:3000 \
    -e NODE_ENV=production \
    -e NEXT_PUBLIC_API_URL=https://sandboxapi.augmentgroup.ai \
    -e NEXTAUTH_URL=https://sandbox.augmentgroup.ai \
    --log-driver json-file \
    --log-opt max-size=50m \
    --log-opt max-file=10 \
    ${FULL_IMAGE}

# Wait for container to be healthy
print_status "Waiting for container to be healthy..."
sleep 10

# Check if container is running
if docker ps | grep -q ${CONTAINER_NAME}; then
    print_status "Container is running"
else
    print_error "Container failed to start"
    docker logs ${CONTAINER_NAME}
    exit 1
fi

# Health check
print_status "Performing health check..."
if curl -f -s -o /dev/null http://localhost:3000; then
    print_status "Health check passed"
else
    print_warning "Health check failed, but container is running"
    print_status "Check logs with: docker logs ${CONTAINER_NAME}"
fi

# Cleanup old images
print_status "Cleaning up old images..."
docker image prune -af --filter="label!=keep" || true

print_status "Deployment completed successfully!"
print_status "Container: ${CONTAINER_NAME}"
print_status "Access the UI at: https://sandbox.augmentgroup.ai"
print_status ""
print_status "Useful commands:"
echo "  - View logs: docker logs -f ${CONTAINER_NAME}"
echo "  - Check status: docker ps | grep ${CONTAINER_NAME}"
echo "  - Restart container: docker restart ${CONTAINER_NAME}"
echo "  - Stop container: docker stop ${CONTAINER_NAME}"