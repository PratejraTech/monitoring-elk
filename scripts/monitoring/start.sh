#!/bin/bash
# Start monitoring stack with Docker Compose
# Usage: ./start.sh [dev|stage|prod]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"
MONITORING_DIR="${ROOT_DIR}/monitoring"

# Default to dev if no environment specified
ENV="${1:-dev}"

# Validate environment
if [[ ! "${ENV}" =~ ^(dev|stage|prod)$ ]]; then
  echo "Error: Invalid environment '${ENV}'. Must be one of: dev, stage, prod"
  exit 1
fi

# Check if .env file exists at project root, create from example if not
ENV_FILE="${ROOT_DIR}/.env"
ENV_EXAMPLE="${ROOT_DIR}/.env.example"

if [ ! -f "${ENV_FILE}" ]; then
  echo "Warning: .env file not found at ${ENV_FILE}. Creating from .env.example..."
  if [ -f "${ENV_EXAMPLE}" ]; then
    cp "${ENV_EXAMPLE}" "${ENV_FILE}"
    echo "Please update ${ENV_FILE} with your configuration before continuing."
    exit 1
  else
    echo "Error: .env.example not found at ${ENV_EXAMPLE}. Cannot create .env file."
    exit 1
  fi
fi

# Load environment variables from root .env file
set -a
source "${ENV_FILE}"
set +a

# Override ENV if provided as argument
export ENV="${ENV}"

# Check if Prometheus config exists for this environment
PROMETHEUS_CONFIG="${MONITORING_DIR}/config/prometheus/${ENV}/prometheus.yml"
if [ ! -f "${PROMETHEUS_CONFIG}" ]; then
  echo "Error: Prometheus config not found for environment '${ENV}': ${PROMETHEUS_CONFIG}"
  exit 1
fi

echo "Starting monitoring stack for environment: ${ENV}"

# Change to root directory where docker-compose.yml is located
cd "${ROOT_DIR}"

# Start services
docker-compose up -d

echo "Monitoring stack started."
echo "Prometheus UI: http://localhost:${PROMETHEUS_PORT}"
echo "Grafana UI: http://localhost:${GRAFANA_PORT}"
echo "Health API: http://localhost:${HEALTH_API_PORT}"
echo ""
echo "To view logs: docker-compose -f ${ROOT_DIR}/docker-compose.yml logs -f"
echo "To stop: ${SCRIPT_DIR}/stop.sh"

