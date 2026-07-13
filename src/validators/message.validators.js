const { body, param } = require("express-validator");

/**
 * Validators for message routes.
 */

/**
 * POST /consultations/:id/messages
 * Validates: message (required, non-empty string)
 */
const sendMessageValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Consultation ID must be a positive integer."),

  body("message")
    .notEmpty()
    .withMessage("Message content is required.")
    .isString()
    .withMessage("Message must be a string.")
    .isLength({ min: 1, max: 5000 })
    .withMessage("Message must be between 1 and 5000 characters."),
];

/**
 * GET /consultations/:id/messages
 * Validates the :id param (same as send, reused for clarity)
 */
const getMessagesValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Consultation ID must be a positive integer."),
];

module.exports = { sendMessageValidator, getMessagesValidator };
