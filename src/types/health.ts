/**
 * Health check type definitions
 */

export type ServiceStatus = "healthy" | "degraded" | "unhealthy";

export interface ServiceHealth {
  status: ServiceStatus;
  url: string;
  responseTime?: number;
  error?: string;
}

export interface HealthResponse {
  status: ServiceStatus;
  timestamp: string;
  services: {
    prometheus: ServiceHealth;
    grafana: ServiceHealth;
  };
}

