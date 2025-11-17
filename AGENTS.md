# AGENTS – Monitoring Stack (Prometheus + Grafana)

This document defines the agent roles and responsibilities for the **Monitoring Stack** used by the Pratejra SSO Portal and other services.

The monitoring stack is an **isolated, reusable service** based on **Prometheus + Grafana**, deployed in Docker (and/or ECS) and configured to scrape approximately five services per environment using static Prometheus targets. It is ELK-ready for future log integration.

The following agents and roles are defined in the context of this monitoring module.

---

## 1. monitoring-architect

**Scope**

- Overall architecture and design of the monitoring stack.
- Defines metrics strategy, labeling conventions, and dashboard categories.
- Ensures alignment with project-wide observability goals and `.cursorrules`.

**Responsibilities**

- Owns the conceptual design for:
  - Prometheus jobs and labels (backend, workers, models, Redis).
  - Grafana dashboard families (SLOs, backend metrics, worker metrics, Redis, models).
- Documents:
  - Monitoring runbook (`/monitoring/RUNBOOK.md`).
  - High-level architecture under `/monitoring/docs/`.
- Approves changes to:
  - `monitoring.mdc`
  - Overall observability patterns affecting multiple modules.

**Owned Paths (subject to `.cursorrules`)**

- `/monitoring/docs/`
- `/monitoring/monitoring.mdc` (co-owned with devops-agent)
- Design sections in `/infra/observability/`

---

## 2. devops-agent

**Scope**

- Implementation and operation of the monitoring stack infrastructure.
- Docker, ECS, networking, volumes, and integration with the runtime environments.

**Responsibilities**

- Maintains:
  - Docker orchestration definition for monitoring (e.g. `docker-compose`-style files) under `/monitoring/infra/`.
  - ECS / infrastructure definitions under `/infra/observability/monitoring-service/`.
- Ensures:
  - Prometheus can scrape all configured targets.
  - Grafana is reachable only via appropriate networks and access controls.
  - Persistent storage volumes for Prometheus TSDB and Grafana data.
- Implements:
  - Environment-specific configuration for dev/stage/prod.
  - Retention and capacity settings (storage, CPU, memory).

**Owned Paths**

- `/monitoring/infra/`
- `/infra/observability/monitoring-service/`
- `/monitoring/logs/` (technical logs from monitoring deployment)
- CI/CD jobs touching monitoring deployment (`.github/workflows/monitoring*.yml`, if present)

---

## 3. backend-agent

**Scope**

- Exposing metrics from backend services in a Prometheus-friendly way.
- Ensuring backend metrics contracts are consistent and labeled correctly.

**Responsibilities**

- Implements and maintains `/metrics` endpoints for backend services:
  - Request counts
  - Latency histograms
  - HTTP status code breakdown
- Ensures:
  - Each backend service uses consistent labels (`service`, `component`, `route`, `method`).
  - Metrics are backward compatible when possible to avoid breaking dashboards.
- Collaborates on:
  - SLO definitions and error budget related metrics.

**Owned Paths (relevant to monitoring)**

- `/backend/utils/metrics/`
- `/backend/api/routes/metrics/`
- Backend-specific metrics documentation in `/backend/docs/metrics.md`

---

## 4. frontend-agent

**Scope**

- Integrating the PratejraSSO frontend with monitoring where appropriate (e.g. linking to Grafana, simple client-side metrics if later added).

**Responsibilities**

- Provides:
  - Links or embedded panels for Grafana dashboards in admin views (if required).
- Coordinates:
  - Any future client-side telemetry hooks that might be exposed as Prometheus metrics (e.g. via a small backend collector).

**Owned Paths (relevant to monitoring)**

- `/frontend/features/admin-metrics/`
- `/frontend/components/admin/GrafanaLink` (if implemented)
- Frontend metrics UX documentation in `/frontend/docs/metrics-ui.md`

---

## 5. platform-agent

**Scope**

- Configuration and parameterization of monitoring across environments.

**Responsibilities**

- Manages configuration entries relevant to monitoring in:
  - `.config/sso-config.yaml` (e.g. environment name, service IDs, monitoring URLs).
- Ensures:
  - Environment metadata is correctly surfaced (e.g. `env=dev|stage|prod` labels).
  - Configuration remains consistent with `monitoring.mdc`.

**Owned Paths**

- `/.config/` (monitoring-related sections)
- `/monitoring/config/` (environment-specific configurations for targets & labels)

---

## 6. automation-agent

**Scope**

- CI/CD and automation surrounding monitoring configuration and integration tests.

**Responsibilities**

- Implements:
  - Validation scripts for monitoring configuration (e.g. Prometheus config linting).
  - Smoke tests that verify Prometheus targets are scrapeable.
- Automates:
  - Start/stop of monitoring stack in ephemeral test environments.
  - Basic “is monitoring healthy?” checks in pipelines.

**Owned Paths**

- `/scripts/monitoring/`
- `/scripts/validate/monitoring-*`
- `/integration/tests/monitoring/` (integration tests that exercise the monitoring stack)

---

## 7. integration-architect (role, not necessarily a separate agent)

**Scope**

- Oversees cross-module integration between monitoring stack and application modules.

**Responsibilities**

- Ensures:
  - Monitoring coverage for core business flows (auth, SSO, admin actions).
  - Observability standards are followed across backend, frontend, and infra.
- Coordinates:
  - Integration runs and sign-offs documented under `/integration/runbooks/`.

**Owned Paths (shared)**

- `/integration/runbooks/monitoring-integration.md`
- `/integration/issues/monitoring-*`

---

## 8. Decision & Change Governance

- Changes to monitoring infrastructure (`/monitoring`, `/infra/observability/`) require:
  - **devops-agent** approval
  - **monitoring-architect** review for major architecture shifts
- Changes to metrics emitted by services require:
  - Approval by the owning service agent (e.g. `backend-agent`) and notification to the `monitoring-architect` if dashboards may be impacted.
- All changes MUST comply with:
  - `.cursorrules` – directory ownership, tests, and review requirements.
  - `monitoring.mdc` – declared responsibilities and interfaces.

