/**
 * Prometheus health check service
 */

import type { ServiceHealth } from "../types/health";
import { config } from "../config/env";

const TIMEOUT_MS = 5000;

/**
 * Check Prometheus health
 */
export async function checkPrometheusHealth(): Promise<ServiceHealth> {
  const startTime = Date.now();
  const url = `${config.prometheusUrl}/-/healthy`;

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
      return {
        status: "healthy",
        url: config.prometheusUrl,
        responseTime,
      };
    } else {
      return {
        status: "unhealthy",
        url: config.prometheusUrl,
        responseTime,
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }
  } catch (error) {
    const responseTime = Date.now() - startTime;
    return {
      status: "unhealthy",
      url: config.prometheusUrl,
      responseTime,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Check if Prometheus API is accessible
 */
export async function checkPrometheusApi(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const response = await fetch(`${config.prometheusUrl}/api/v1/query?query=up`, {
      signal: controller.signal,
      method: "GET",
    });

    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}

