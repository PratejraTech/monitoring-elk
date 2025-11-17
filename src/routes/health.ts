/**
 * Health check routes
 */

import type { HealthResponse, ServiceStatus } from "../types/health";
import { checkPrometheusHealth } from "../services/prometheus";
import { checkGrafanaHealth } from "../services/grafana";

/**
 * Determine overall status from service statuses
 */
function determineOverallStatus(
  prometheusStatus: ServiceStatus,
  grafanaStatus: ServiceStatus
): ServiceStatus {
  if (prometheusStatus === "healthy" && grafanaStatus === "healthy") {
    return "healthy";
  }
  if (prometheusStatus === "unhealthy" || grafanaStatus === "unhealthy") {
    return "unhealthy";
  }
  return "degraded";
}

/**
 * Health check endpoint handler
 */
export async function healthHandler(): Promise<Response> {
  try {
    const [prometheusHealth, grafanaHealth] = await Promise.all([
      checkPrometheusHealth(),
      checkGrafanaHealth(),
    ]);

    const overallStatus = determineOverallStatus(
      prometheusHealth.status,
      grafanaHealth.status
    );

    const response: HealthResponse = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      services: {
        prometheus: prometheusHealth,
        grafana: grafanaHealth,
      },
    };

    const statusCode = overallStatus === "healthy" ? 200 : overallStatus === "degraded" ? 200 : 503;

    return new Response(JSON.stringify(response, null, 2), {
      status: statusCode,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    const errorResponse = {
      status: "unhealthy" as ServiceStatus,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error),
      services: {
        prometheus: {
          status: "unhealthy" as ServiceStatus,
          url: "unknown",
          error: "Health check failed",
        },
        grafana: {
          status: "unhealthy" as ServiceStatus,
          url: "unknown",
          error: "Health check failed",
        },
      },
    };

    return new Response(JSON.stringify(errorResponse, null, 2), {
      status: 503,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
}

/**
 * Readiness check endpoint (simpler, for Kubernetes/Docker)
 */
export async function readinessHandler(): Promise<Response> {
  try {
    const [prometheusHealth, grafanaHealth] = await Promise.all([
      checkPrometheusHealth(),
      checkGrafanaHealth(),
    ]);

    const isReady =
      prometheusHealth.status === "healthy" && grafanaHealth.status === "healthy";

    return new Response(
      JSON.stringify({
        ready: isReady,
        timestamp: new Date().toISOString(),
      }),
      {
        status: isReady ? 200 : 503,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  } catch {
    return new Response(
      JSON.stringify({
        ready: false,
        timestamp: new Date().toISOString(),
      }),
      {
        status: 503,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
}

/**
 * Liveness check endpoint (simple ping)
 */
export async function livenessHandler(): Promise<Response> {
  return new Response(
    JSON.stringify({
      alive: true,
      timestamp: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}

