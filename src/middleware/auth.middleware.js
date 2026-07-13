const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");

/**
 * authenticate — JWT verification middleware.
 *
 * Reads the `Authorization: Bearer <token>` header,
 * verifies the token, and attaches the decoded payload
 * as `req.user = { id, role }`.
 *
 * Throws:
 *   401 — token missing, malformed, expired, or invalid signature
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(401, "Access denied. No token provided.");
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach minimal user info — never trust the client for role
    req.user = {
      id: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);

    if (error.name === "TokenExpiredError") {
      return next(new ApiError(401, "Token has expired. Please log in again."));
    }
    if (error.name === "JsonWebTokenError") {
      return next(new ApiError(401, "Invalid token. Please log in again."));
    }

    next(new ApiError(401, "Authentication failed."));
  }
};

module.exports = { authenticate };
