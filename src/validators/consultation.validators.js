const { body, param } = require("express-validator");

/**
 * Validators for consultation routes.
 */

/**
 * POST /consultations
 * Validates: doctorId (required, positive integer)
 */
const createConsultationValidator = [
  body("doctorId")
    .notEmpty()
    .withMessage("doctorId is required.")
    .isInt({ min: 1 })
    .withMessage("doctorId must be a positive integer."),
];

/**
 * PATCH /consultations/:id/status
 * Validates: status (required, valid enum value)
 */
const updateStatusValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Consultation ID must be a positive integer."),

  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(["PENDING", "ACTIVE", "COMPLETED"])
    .withMessage("Status must be one of: PENDING, ACTIVE, COMPLETED."),
];

/**
 * GET /consultations/:id  and  GET /consultations/:id/messages
 * Validates the :id param
 */
const consultationIdParamValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Consultation ID must be a positive integer."),
];

module.exports = {
  createConsultationValidator,
  updateStatusValidator,
  consultationIdParamValidator,
};
