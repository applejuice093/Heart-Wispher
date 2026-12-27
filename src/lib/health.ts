/**
 * Health check payload builder shared by the /api readiness endpoint.
 */

export interface HealthPayload {
  ok: true;
  service: "heart-whisper";
  message: string;
  timestamp: string;
}

export function buildHealthPayload(now: Date = new Date()): HealthPayload {
  const safeDate = Number.isNaN(now.getTime()) ? new Date() : now;
  return {
    ok: true,
    service: "heart-whisper",
    message: "HeartWhisper API is running",
    timestamp: safeDate.toISOString(),
  };
}
