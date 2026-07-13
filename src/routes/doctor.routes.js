const { Router } = require("express");
const { listDoctors, getDoctorById } = require("../controllers/doctor.controller");

const router = Router();

/**
 * @route   GET /doctors
 * @desc    List all doctors with their profiles
 * @access  Public
 */
router.get("/", listDoctors);

/**
 * @route   GET /doctors/:id
 * @desc    Get a single doctor by ID
 * @access  Public
 */
router.get("/:id", getDoctorById);

module.exports = router;
