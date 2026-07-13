const ApiError = require("../utils/ApiError");

/**
 * requireRole — role-based access control middleware factory.
 *
 * Usage:
 *   router.post('/consultations', authenticate, requireRole('PATIENT'), handler)
 *
 * @param {...string} roles - Allowed role(s): 'PATIENT' | 'DOCTOR'
 * @returns Express middleware that enforces the role check
 *
 * Throws:
 *   403 — authenticated user's role is not in the allowed list
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      // authenticate middleware should have run first
      return next(new ApiError(401, "Authentication required."));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Access denied. This action requires role: ${roles.join(" or ")}.`
        )
      );
    }

    next();
  };
};

module.exports = { requireRole };
