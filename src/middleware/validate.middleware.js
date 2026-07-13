const { validationResult } = require("express-validator");
const ApiError = require("../utils/ApiError");

/**
 * validate — runs validationResult() after express-validator chains
 * and throws a 400 ApiError with structured field errors if any fail.
 *
 * Place this middleware AFTER your validator chain array:
 *
 * @example
 *   router.post('/register', registerValidator, validate, authController.register);
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const fieldErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    return next(
      new ApiError(400, "Validation failed. Please check your input.", fieldErrors)
    );
  }

  next();
};

module.exports = { validate };
