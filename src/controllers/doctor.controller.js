const { prisma } = require("../config/db");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// ─── GET /doctors ─────────────────────────────────────────────────────────────
/**
 * Returns all users with role=DOCTOR, including their DoctorProfile.
 * Password is never included.
 */
const listDoctors = asyncHandler(async (req, res) => {
  const doctors = await prisma.user.findMany({
    where: { role: "DOCTOR" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      doctorProfile: {
        select: {
          specialization: true,
          yearsOfExperience: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return sendSuccess(res, 200, doctors, `${doctors.length} doctor(s) found.`);
});

// ─── GET /doctors/:id ─────────────────────────────────────────────────────────
/**
 * Returns a single doctor by ID (only if role=DOCTOR).
 * 404 if not found or user is not a doctor.
 */
const getDoctorById = asyncHandler(async (req, res) => {
  const doctorId = parseInt(req.params.id, 10);

  if (isNaN(doctorId) || doctorId < 1) {
    throw new ApiError(400, "Doctor ID must be a positive integer.");
  }

  const doctor = await prisma.user.findFirst({
    where: {
      id: doctorId,
      role: "DOCTOR",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      doctorProfile: {
        select: {
          specialization: true,
          yearsOfExperience: true,
        },
      },
    },
  });

  if (!doctor) {
    throw new ApiError(404, "Doctor not found.");
  }

  return sendSuccess(res, 200, doctor, "Doctor retrieved.");
});

module.exports = { listDoctors, getDoctorById };
