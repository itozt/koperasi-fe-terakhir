#!/bin/bash
set -e

echo -e "\nStarting CI stage: ${CI_JOB_STAGE}"

PROJECT_DIR="/var/www/koperasi/${CI_PROJECT_NAME}"
REPO_URL="https://${GITLAB_PAT}@gitlab.iimlab.id/${CI_PROJECT_PATH}.git"
CI_PROJECT_NAME_LOWER="$(echo "${CI_PROJECT_NAME}" | tr '[:upper:]' '[:lower:]')"

export CI_PROJECT_NAME_LOWER
export DOCKER_BUILDKIT=1
export COMPOSE_DOCKER_CLI_BUILD=1

pull_code() {
  echo -e "\n[Pull] Pulling code from repository..."
  cd /var/www/koperasi/
  if [ ! -d "${CI_PROJECT_NAME}" ]; then
    echo "Cloning project in $(pwd) ..."
    git clone --depth 1 "${REPO_URL}" || { echo "Clone failed"; exit 1; }
  fi
  cd "${PROJECT_DIR}"
  git fetch --depth 1 origin main
  git reset --hard origin/main
}

build_image() {
  echo -e "\n[Build] Building Docker image with BuildKit..."
  cd "${PROJECT_DIR}"

  VERSION=$(date +%Y%m%d%H%M%S)
  IMAGE_NAME="${CI_PROJECT_NAME_LOWER}:${VERSION}"
  REGISTRY_IMAGE="localhost:8001/${CI_PROJECT_NAME_LOWER}:${VERSION}"
  REGISTRY_LATEST="localhost:8001/${CI_PROJECT_NAME_LOWER}:latest"

  # Build dengan BuildKit cache
  if ! docker build \
    --build-arg BUILDKIT_INLINE_CACHE=1 \
    --cache-from "${REGISTRY_LATEST}" \
    -t "${IMAGE_NAME}" \
    -t "${REGISTRY_IMAGE}" \
    -t "${REGISTRY_LATEST}" \
    .; then
    echo "Docker build failed"
    exit 1
  fi

  # Push ke registry
  echo -e "\n[Build] Pushing images to registry..."
  docker push "${REGISTRY_IMAGE}" &
  docker push "${REGISTRY_LATEST}" &
  wait

  # Cleanup local images
  docker rmi "${IMAGE_NAME}" 2>/dev/null || true
  docker rmi "${REGISTRY_IMAGE}" 2>/dev/null || true
}

deploy_app() {
  echo -e "\n[Deploy] Deploying application..."
  cd "${PROJECT_DIR}"

  # Stop existing container
  if docker ps -a --format '{{.Names}}' | grep -Eq "^${CI_PROJECT_NAME}\$|^erp_fe\$"; then
    docker stop "${CI_PROJECT_NAME}" erp_fe 2>/dev/null || true
    docker rm "${CI_PROJECT_NAME}" erp_fe 2>/dev/null || true
  fi

  # Pull latest image
  docker pull "localhost:8001/${CI_PROJECT_NAME_LOWER}:latest"

  # Deploy dengan docker compose
  if command -v docker-compose &> /dev/null; then
    docker-compose -f docker-compose.yml up -d
  elif docker compose version &> /dev/null; then
    docker compose -f docker-compose.yml up -d
  else
    docker run -d \
      --name erp_fe \
      --network portal-be_erp_network \
      -p 3510:3510 \
      --restart always \
      "localhost:8001/${CI_PROJECT_NAME_LOWER}:latest"
  fi

  echo -e "\n[Deploy] Application deployed successfully!"
}

case "$CI_JOB_STAGE" in
  prepare|pull) pull_code ;;
  build) build_image ;;
  deploy) deploy_app ;;
  *) echo "Unknown stage: $CI_JOB_STAGE"; exit 1 ;;
esac
