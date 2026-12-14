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
const CIRCULAR = "[Circular]";
const SECRET_KEY_FRAGMENTS = [
  "password",
  "passwd",
  "secret",
  "token",
  "authorization",
  "apikey",
  "databaseurl",
  "directurl",
  "jwt",
  "cookie",
  "credential",
];

/** Entry fields owned by the logger; metadata must never overwrite them. */
const RESERVED_ENTRY_KEYS = new Set(["timestamp", "level", "message"]);
/** Dangerous object keys that must not be copied from metadata. */
const BLOCKED_META_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Normalizes a key before matching (lowercase, punctuation removed) so that
 * `databaseUrl`, `DATABASE_URL`, `directUrl`, `DIRECT_URL`, `x-api-key` and
 * `apiKey` are all recognized.
 */
function isSecretKey(key: string): boolean {
  const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
  return SECRET_KEY_FRAGMENTS.some((fragment) => normalized.includes(fragment));
}

export function redact(
  value: unknown,
  ancestors: WeakSet<object> = new WeakSet(),
): unknown {
  if (Array.isArray(value)) {
    if (ancestors.has(value)) {
      return CIRCULAR;
    }
    ancestors.add(value);
    const out = value.map((item) => redact(item, ancestors));
    ancestors.delete(value);
    return out;
  }
  if (value !== null && typeof value === "object") {
    if (ancestors.has(value)) {
      return CIRCULAR;
    }
    ancestors.add(value);
    const entries: Array<[string, unknown]> = [];
    for (const [key, entry] of Object.entries(value)) {
      entries.push([key, isSecretKey(key) ? REDACTED : redact(entry, ancestors)]);
    }
    ancestors.delete(value);
    return Object.fromEntries(entries);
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
        for (const [key, value] of Object.entries(safe)) {
          if (RESERVED_ENTRY_KEYS.has(key) || BLOCKED_META_KEYS.has(key)) {
            continue;
          }
          entry[key] = value;
        }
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
