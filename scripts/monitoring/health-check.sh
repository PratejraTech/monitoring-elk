#!/bin/bash
# Health check for monitoring stack services
# Usage: ./health-check.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"

cd "${ROOT_DIR}"

# Check if services are running
echo "Checking monitoring stack health..."

# Check Prometheus
PROMETHEUS_CONTAINER="monitoring-prometheus"
if docker ps --format '{{.Names}}' | grep -q "^${PROMETHEUS_CONTAINER}$"; then
  if docker exec "${PROMETHEUS_CONTAINER}" wget --quiet --tries=1 --spider http://localhost:9090/-/healthy 2>/dev/null; then
    echo "✓ Prometheus is healthy"
  else
    echo "✗ Prometheus container is running but health check failed"
    exit 1
  fi
else
  echo "✗ Prometheus container is not running"
  exit 1
fi

# Check Grafana
GRAFANA_CONTAINER="monitoring-grafana"
if docker ps --format '{{.Names}}' | grep -q "^${GRAFANA_CONTAINER}$"; then
  if docker exec "${GRAFANA_CONTAINER}" wget --quiet --tries=1 --spider http://localhost:3000/api/health 2>/dev/null; then
    echo "✓ Grafana is healthy"
  else
    echo "✗ Grafana container is running but health check failed"
    exit 1
  fi
else
  echo "✗ Grafana container is not running"
  exit 1
fi

# Check Health API
HEALTH_API_CONTAINER="monitoring-health-api"
if docker ps --format '{{.Names}}' | grep -q "^${HEALTH_API_CONTAINER}$"; then
  if docker exec "${HEALTH_API_CONTAINER}" wget --quiet --tries=1 --spider http://localhost:8080/live 2>/dev/null; then
    echo "✓ Health API is healthy"
  else
    echo "✗ Health API container is running but health check failed"
    exit 1
  fi
else
  echo "⚠ Health API container is not running (optional service)"
fi

# Check if Prometheus can scrape targets (basic check)
echo ""
echo "Checking Prometheus targets..."
PROMETHEUS_TARGETS=$(docker exec "${PROMETHEUS_CONTAINER}" wget -qO- http://localhost:9090/api/v1/targets 2>/dev/null | grep -o '"health":"[^"]*"' | head -1 || echo "")
if [ -n "${PROMETHEUS_TARGETS}" ]; then
  echo "✓ Prometheus targets endpoint accessible"
else
  echo "⚠ Prometheus targets endpoint not accessible (may be normal if no targets configured)"
fi

echo ""
echo "All health checks passed!"

