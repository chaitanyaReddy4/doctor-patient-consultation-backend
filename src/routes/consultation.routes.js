const { Router } = require("express");
const {
  createConsultation,
  listConsultations,
  getConsultation,
  updateStatus,
} = require("../controllers/consultation.controller");
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validate.middleware");
const {
  createConsultationValidator,
  updateStatusValidator,
  consultationIdParamValidator,
} = require("../validators/consultation.validators");

// Message routes are mounted here as well (nested under :id)
const { sendMessage, getMessages } = require("../controllers/message.controller");
const { sendMessageValidator, getMessagesValidator } = require("../validators/message.validators");

const router = Router();

// All consultation routes require authentication
router.use(authenticate);

/**
 * @route   POST /consultations
 * @desc    Create a new consultation request (PATIENT only)
 * @access  Private — PATIENT
 */
router.post(
  "/",
  requireRole("PATIENT"),
  createConsultationValidator,
  validate,
  createConsultation
);

/**
 * @route   GET /consultations
 * @desc    List consultations for the logged-in user (paginated)
 * @access  Private
 */
router.get("/", listConsultations);

/**
 * @route   GET /consultations/:id
 * @desc    Get a single consultation (only assigned patient/doctor)
 * @access  Private
 */
router.get("/:id", consultationIdParamValidator, validate, getConsultation);

/**
 * @route   PATCH /consultations/:id/status
 * @desc    Update consultation status (DOCTOR only, valid transitions enforced)
 * @access  Private — DOCTOR
 */
router.patch(
  "/:id/status",
  requireRole("DOCTOR"),
  updateStatusValidator,
  validate,
  updateStatus
);

// ─── Nested Message Routes ────────────────────────────────────────────────────

/**
 * @route   POST /consultations/:id/messages
 * @desc    Send a message (consultation must be ACTIVE, user must be assigned)
 * @access  Private
 */
router.post(
  "/:id/messages",
  sendMessageValidator,
  validate,
  sendMessage
);

/**
 * @route   GET /consultations/:id/messages
 * @desc    Get paginated messages (chronological ASC, assigned users only)
 * @access  Private
 */
router.get(
  "/:id/messages",
  getMessagesValidator,
  validate,
  getMessages
);

module.exports = router;
