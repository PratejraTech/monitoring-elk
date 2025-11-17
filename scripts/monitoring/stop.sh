#!/bin/bash
# Stop monitoring stack gracefully, preserving volumes
# Usage: ./stop.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"

echo "Stopping monitoring stack..."

cd "${ROOT_DIR}"

# Stop services gracefully
docker-compose down

echo "Monitoring stack stopped."
echo "Note: Volumes are preserved. Data will be available on next start."
echo ""
echo "To remove volumes (WARNING: deletes all data):"
echo "  docker-compose -f ${ROOT_DIR}/docker-compose.yml down -v"

