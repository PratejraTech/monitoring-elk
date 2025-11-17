/**
 * Grafana health check service
 */

import type { ServiceHealth } from "../types/health";
import { config } from "../config/env";

const TIMEOUT_MS = 5000;

/**
 * Check Grafana health
 */
export async function checkGrafanaHealth(): Promise<ServiceHealth> {
  const startTime = Date.now();
  const url = `${config.grafanaUrl}/api/health`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const response = await fetch(url, {
      signal: controller.signal,
      method: "GET",
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    if (response.ok) {
      const data = await response.json().catch(() => ({}));
      return {
        status: "healthy",
        url: config.grafanaUrl,
        responseTime,
      };
    } else {
      return {
        status: "unhealthy",
        url: config.grafanaUrl,
        responseTime,
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }
  } catch (error) {
    const responseTime = Date.now() - startTime;
    return {
      status: "unhealthy",
      url: config.grafanaUrl,
      responseTime,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Check if Grafana API is accessible
 */
export async function checkGrafanaApi(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const response = await fetch(`${config.grafanaUrl}/api/health`, {
      signal: controller.signal,
      method: "GET",
    });

    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}

