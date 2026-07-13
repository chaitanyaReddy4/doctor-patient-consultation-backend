/**
 * Custom API Error class.
 * Extends the native Error to carry an HTTP status code
 * and optional field-level validation errors.
 *
 * @example
 *   throw new ApiError(404, "User not found");
 *   throw new ApiError(400, "Validation failed", [{ field: "email", msg: "Invalid email" }]);
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code (e.g. 400, 401, 403, 404, 409, 500)
   * @param {string} message    - Human-readable error message
   * @param {Array}  [errors]   - Optional array of field-level error objects
   */
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.name = "ApiError";

    // Maintain proper stack trace (V8 only)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError);
    }
  }
}

module.exports = ApiError;
