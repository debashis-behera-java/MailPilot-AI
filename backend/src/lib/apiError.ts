/**
 * Domain error type mapped to the standard API error envelope by
 * middleware/errorHandler.ts (docs/API_DOCUMENTATION.md §11,
 * docs/DEVELOPMENT_GUIDELINES.md §4–§5).
 */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function validationError(details?: unknown): ApiError {
  return new ApiError(422, "VALIDATION_ERROR", "Request validation failed", details);
}

export function notFound(message = "Resource not found"): ApiError {
  return new ApiError(404, "NOT_FOUND", message);
}

export function internalError(): ApiError {
  return new ApiError(500, "INTERNAL_ERROR", "Internal server error");
}
