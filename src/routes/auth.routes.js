const { Router } = require("express");
const { register, login, getProfile } = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");
const { registerValidator, loginValidator } = require("../validators/auth.validators");

const router = Router();

/**
 * @route   POST /auth/register
 * @desc    Register a new user (PATIENT or DOCTOR)
 * @access  Public
 */
router.post("/register", registerValidator, validate, register);

/**
 * @route   POST /auth/login
 * @desc    Login and receive a JWT token
 * @access  Public
 */
router.post("/login", loginValidator, validate, login);

/**
 * @route   GET /profile
 * @desc    Get the authenticated user's profile (no password)
 * @access  Private
 */
router.get("/profile", authenticate, getProfile);

module.exports = router;
