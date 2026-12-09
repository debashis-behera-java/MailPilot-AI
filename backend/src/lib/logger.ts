/**
 * Structured JSON logger with mandatory secret/PII redaction
 * (docs/DEVELOPMENT_GUIDELINES.md §7, docs/SECURITY.md §9).
 *
 * Every line is one JSON object: timestamp, level, message, plus any
 * context fields. Values whose key looks secret-bearing (password, token,
 * secret, authorization, ...) are replaced with "[REDACTED]" recursively,
 * so callers can safely pass context objects without leaking secrets.
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface Logger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}

const REDACTED = "[REDACTED]";
const SECRET_KEY_FRAGMENTS = [
  "password",
  "passwd",
  "secret",
  "token",
  "authorization",
  "apikey",
  "api_key",
  "database_url",
  "jwt",
  "cookie",
  "credential",
];

function isSecretKey(key: string): boolean {
  const lower = key.toLowerCase();
  return SECRET_KEY_FRAGMENTS.some((fragment) => lower.includes(fragment));
}

export function redact(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redact(item));
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      out[key] = isSecretKey(key) ? REDACTED : redact(entry);
    }
    return out;
  }
  return value;
}

export function createLogger(
  write: (line: string, level: LogLevel) => void = (line, level) => {
    if (level === "error") {
      console.error(line);
    } else {
      console.log(line);
    }
  },
): Logger {
  const log = (level: LogLevel, message: string, meta?: Record<string, unknown>) => {
    const entry: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      level,
      message,
    };
    if (meta !== undefined) {
      const safe = redact(meta);
      if (safe !== null && typeof safe === "object" && !Array.isArray(safe)) {
        Object.assign(entry, safe);
      }
    }
    write(JSON.stringify(entry), level);
  };
  return {
    debug: (message, meta) => log("debug", message, meta),
    info: (message, meta) => log("info", message, meta),
    warn: (message, meta) => log("warn", message, meta),
    error: (message, meta) => log("error", message, meta),
  };
}

/** Shared application logger. */
export const logger: Logger = createLogger();
