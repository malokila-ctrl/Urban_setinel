/**
 * Minimal structured security logger. In production, pipe to a SIEM
 * (Datadog, Loki, CloudWatch...) instead of stdout.
 */
type SecurityEvent =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "REGISTER"
  | "ROLE_CHANGED"
  | "ROLE_CHANGE_DENIED"
  | "USER_DELETED"
  | "DELETE_DENIED"
  | "AUTH_DENIED"
  | "INCIDENT_CREATED"
  | "INCIDENT_STATUS_CHANGED"
  | "INCIDENT_DELETED";

export function logSecurityEvent(event: SecurityEvent, meta: Record<string, unknown> = {}) {
  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify({
      level: "security",
      event,
      ts: new Date().toISOString(),
      ...meta,
    }),
  );
}
