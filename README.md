# Monitoring Service

Self-contained, reusable monitoring stack with Prometheus, Grafana, and Health API service.

## Overview

This monitoring service provides:
- **Prometheus**: Metrics collection and storage
- **Grafana**: Metrics visualization and dashboards
- **Health API**: Health check endpoints for monitoring stack components

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Bun (for local development)

### Setup

1. **Copy environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Update `.env` with your configuration:**
   - Set Grafana admin credentials
   - Adjust ports if needed
   - Configure environment (dev/stage/prod)

3. **Start the stack:**
   ```bash
   ./scripts/monitoring/start.sh dev
   ```

4. **Access services:**
   - Prometheus: http://localhost:9090
   - Grafana: http://localhost:3000
   - Health API: http://localhost:8080

### Local Development

Run the Health API service locally:

```bash
# Install dependencies
bun install

# Run in development mode
bun run dev

# Or run directly
bun run src/server.ts
```

## Services

### Prometheus
- Metrics collection and storage
- Static target configuration
- Environment-specific configs (dev/stage/prod)

### Grafana
- Dashboard visualization
- Auto-provisioned datasources and dashboards
- Pre-configured dashboards for SLO, backend, worker, model, and Redis metrics

### Health API
- Health check endpoints (`/health`, `/ready`, `/live`)
- Monitors Prometheus and Grafana status
- Kubernetes-ready probes

## Configuration

All configuration is managed via `.env` file at the project root. See `.env.example` for all available options.

**Important**: Never commit `.env` file to version control!

## Documentation

- [Architecture](/monitoring/docs/ARCHITECTURE.md)
- [Runbook](/monitoring/docs/RUNBOOK.md)
- [Service Onboarding](/monitoring/docs/ONBOARDING.md)
- [API Reference](/docs/api/)

## Testing

Run integration tests:

```bash
cd integration/tests/monitoring
bun test
```

## Deployment

### Docker Compose (Local/Dev)

```bash
./scripts/monitoring/start.sh dev
```

### ECS Fargate (Production)

See [ECS Deployment Guide](/infra/observability/monitoring-service/README.md)

## License

See LICENSE file for details.
