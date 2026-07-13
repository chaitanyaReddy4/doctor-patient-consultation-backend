const { body } = require("express-validator");

/**
 * Validators for auth routes.
 */

/**
 * POST /auth/register
 * Validates: name (required), email (valid format), password (min 8),
 * role (must be PATIENT or DOCTOR)
 */
const registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ max: 100 })
    .withMessage("Name must be at most 100 characters."),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long."),

  body("role")
    .notEmpty()
    .withMessage("Role is required.")
    .isIn(["PATIENT", "DOCTOR"])
    .withMessage("Role must be either PATIENT or DOCTOR."),

  // Optional fields for DOCTOR role
  body("specialization")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Specialization cannot be blank if provided."),

  body("yearsOfExperience")
    .optional()
    .isInt({ min: 0, max: 80 })
    .withMessage("Years of experience must be a non-negative integer (0–80)."),
];

/**
 * POST /auth/login
 * Validates: email (valid format), password (required)
 */
const loginValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),

  body("password").notEmpty().withMessage("Password is required."),
];

module.exports = { registerValidator, loginValidator };
