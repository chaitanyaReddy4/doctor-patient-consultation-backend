const ApiError = require("../utils/ApiError");
const { sendError } = require("../utils/ApiResponse");

/**
 * Centralized error handling middleware.
 *
 * Must be the LAST middleware registered in app.js (4 params = Express error handler).
 *
 * Handles:
 *  - ApiError instances (our custom errors)
 *  - Prisma unique constraint violations (P2002) → 409
 *  - Prisma record-not-found (P2025)            → 404
 *  - Prisma foreign key violations (P2003)       → 400
 *  - Generic unhandled errors                    → 500
 */
const errorMiddleware = (err, req, res, next) => {
  // Log all errors in development
  if (process.env.NODE_ENV === "development") {
    console.error("❌ Error:", err);
  } else {
    // In production, only log non-ApiErrors (unexpected errors)
    if (!(err instanceof ApiError)) {
      console.error("❌ Unexpected error:", err);
    }
  }

  // ── Our own ApiError ─────────────────────────────────────────────────────
  if (err instanceof ApiError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  // ── Prisma Errors ─────────────────────────────────────────────────────────
  if (err.code) {
    switch (err.code) {
      case "P2002": // Unique constraint violation
        return sendError(
          res,
          409,
          `A record with that ${err.meta?.target?.join(", ")} already exists.`
        );

      case "P2025": // Record not found (e.g. update/delete on nonexistent row)
        return sendError(res, 404, "The requested resource was not found.");

      case "P2003": // Foreign key constraint failed
        return sendError(
          res,
          400,
          "Referenced resource does not exist."
        );

      case "P2014": // Relation violation
        return sendError(res, 400, "Invalid relation operation.");

      default:
        // Other Prisma errors
        return sendError(res, 500, "A database error occurred.");
    }
  }

  // ── JWT Errors (should be caught in auth.middleware, but safety net) ──────
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return sendError(res, 401, "Invalid or expired authentication token.");
  }

  // ── Validation / syntax errors ────────────────────────────────────────────
  if (err.type === "entity.parse.failed") {
    return sendError(res, 400, "Invalid JSON in request body.");
  }

  // ── Fallback: Generic 500 ─────────────────────────────────────────────────
  return sendError(
    res,
    500,
    process.env.NODE_ENV === "development"
      ? err.message || "Internal server error"
      : "Internal server error"
  );
};

module.exports = { errorMiddleware };
