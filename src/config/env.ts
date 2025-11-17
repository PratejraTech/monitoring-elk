/**
 * Environment configuration
 * Loads and validates environment variables
 */

interface EnvConfig {
  env: string;
  prometheusUrl: string;
  grafanaUrl: string;
  healthApiPort: number;
  healthApiHost: string;
}

/**
 * Load and validate environment configuration
 */
export function loadEnvConfig(): EnvConfig {
  const env = process.env.ENV || "dev";
  const prometheusUrl = process.env.PROMETHEUS_URL || "http://prometheus:9090";
  const grafanaUrl = process.env.GRAFANA_URL || "http://grafana:3000";
  const healthApiPort = parseInt(process.env.HEALTH_API_PORT || "8080", 10);
  const healthApiHost = process.env.HEALTH_API_HOST || "0.0.0.0";

  if (isNaN(healthApiPort) || healthApiPort < 1 || healthApiPort > 65535) {
    throw new Error(`Invalid HEALTH_API_PORT: ${process.env.HEALTH_API_PORT}`);
  }

  return {
    env,
    prometheusUrl,
    grafanaUrl,
    healthApiPort,
    healthApiHost,
  };
}

export const config = loadEnvConfig();

