/**
 * Health API Server
 * Provides health check endpoints for monitoring stack
 */

import { serve } from "bun";
import { config } from "./config/env";
import { healthHandler, readinessHandler, livenessHandler } from "./routes/health";

const PORT = config.healthApiPort;
const HOST = config.healthApiHost;

console.log(`Starting Health API server on ${HOST}:${PORT}`);
console.log(`Environment: ${config.env}`);
console.log(`Prometheus URL: ${config.prometheusUrl}`);
console.log(`Grafana URL: ${config.grafanaUrl}`);

const server = serve({
  port: PORT,
  hostname: HOST,
  fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    // Health check endpoint
    if (path === "/health" && req.method === "GET") {
      return healthHandler();
    }

    // Readiness endpoint (for Kubernetes)
    if (path === "/ready" && req.method === "GET") {
      return readinessHandler();
    }

    // Liveness endpoint (for Kubernetes)
    if (path === "/live" && req.method === "GET") {
      return livenessHandler();
    }

    // Root endpoint
    if (path === "/" && req.method === "GET") {
      return new Response(
        JSON.stringify({
          service: "monitoring-health-api",
          version: "1.0.0",
          endpoints: {
            health: "/health",
            readiness: "/ready",
            liveness: "/live",
          },
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
    }

    // 404 for unknown routes
    return new Response(
      JSON.stringify({
        error: "Not Found",
        path: path,
      }),
      {
        status: 404,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  },
});

console.log(`Health API server listening on http://${HOST}:${PORT}`);
console.log(`Health endpoint: http://${HOST}:${PORT}/health`);

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("Received SIGTERM, shutting down gracefully...");
  server.stop();
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("Received SIGINT, shutting down gracefully...");
  server.stop();
  process.exit(0);
});

