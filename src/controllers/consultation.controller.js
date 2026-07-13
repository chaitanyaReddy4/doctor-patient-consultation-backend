const { prisma } = require("../config/db");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// ─── Valid status transition map ──────────────────────────────────────────────
const VALID_TRANSITIONS = {
  PENDING: "ACTIVE",
  ACTIVE: "COMPLETED",
  COMPLETED: null, // terminal state — no further transitions allowed
};

// ─── Helper: parse pagination params ─────────────────────────────────────────
const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

// ─── POST /consultations ──────────────────────────────────────────────────────
/**
 * PATIENT only.
 * Creates a new consultation with status PENDING.
 * Validates that doctorId belongs to a real DOCTOR.
 */
const createConsultation = asyncHandler(async (req, res) => {
  const patientId = req.user.id;
  const doctorId = parseInt(req.body.doctorId, 10);

  // Verify doctor exists and has DOCTOR role
  const doctor = await prisma.user.findFirst({
    where: { id: doctorId, role: "DOCTOR" },
  });

  if (!doctor) {
    throw new ApiError(404, "Doctor not found. Please provide a valid doctor ID.");
  }

  const consultation = await prisma.consultation.create({
    data: {
      patientId,
      doctorId,
      status: "PENDING",
    },
    include: {
      patient: { select: { id: true, name: true, email: true, role: true } },
      doctor: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          doctorProfile: { select: { specialization: true, yearsOfExperience: true } },
        },
      },
    },
  });

  return sendSuccess(res, 201, consultation, "Consultation request created successfully.");
});

// ─── GET /consultations ───────────────────────────────────────────────────────
/**
 * Returns paginated consultations where the authenticated user is
 * either the patient or the doctor.
 */
const listConsultations = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { page, limit, skip } = parsePagination(req.query);

  const where = {
    OR: [{ patientId: userId }, { doctorId: userId }],
  };

  const [total, consultations] = await Promise.all([
    prisma.consultation.count({ where }),
    prisma.consultation.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        patient: { select: { id: true, name: true, email: true } },
        doctor: {
          select: {
            id: true,
            name: true,
            email: true,
            doctorProfile: { select: { specialization: true } },
          },
        },
      },
    }),
  ]);

  return sendSuccess(
    res,
    200,
    {
      consultations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    },
    "Consultations retrieved."
  );
});

// ─── GET /consultations/:id ───────────────────────────────────────────────────
/**
 * Returns a single consultation.
 * Only the assigned patient or doctor may view it.
 */
const getConsultation = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const consultationId = parseInt(req.params.id, 10);

  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: {
      patient: { select: { id: true, name: true, email: true, role: true } },
      doctor: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          doctorProfile: { select: { specialization: true, yearsOfExperience: true } },
        },
      },
    },
  });

  if (!consultation) {
    throw new ApiError(404, "Consultation not found.");
  }

  // Authorization: only assigned patient or doctor
  if (consultation.patientId !== userId && consultation.doctorId !== userId) {
    throw new ApiError(403, "You are not authorized to view this consultation.");
  }

  return sendSuccess(res, 200, consultation, "Consultation retrieved.");
});

// ─── PATCH /consultations/:id/status ─────────────────────────────────────────
/**
 * DOCTOR only (must be the assigned doctor).
 * Enforces valid transitions: PENDING → ACTIVE → COMPLETED.
 * No skipping, no reverting, no changes after COMPLETED.
 */
const updateStatus = asyncHandler(async (req, res) => {
  const doctorId = req.user.id;
  const consultationId = parseInt(req.params.id, 10);
  const { status: newStatus } = req.body;

  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
  });

  if (!consultation) {
    throw new ApiError(404, "Consultation not found.");
  }

  // Only the assigned doctor may update status
  if (consultation.doctorId !== doctorId) {
    throw new ApiError(403, "You are not the assigned doctor for this consultation.");
  }

  // Validate transition
  const currentStatus = consultation.status;
  const allowedNext = VALID_TRANSITIONS[currentStatus];

  if (allowedNext === null) {
    throw new ApiError(
      400,
      `This consultation is already COMPLETED and cannot be modified.`
    );
  }

  if (newStatus !== allowedNext) {
    throw new ApiError(
      400,
      `Invalid status transition. Current status is "${currentStatus}". The only allowed transition is "${currentStatus}" → "${allowedNext}".`
    );
  }

  const updated = await prisma.consultation.update({
    where: { id: consultationId },
    data: { status: newStatus },
    include: {
      patient: { select: { id: true, name: true, email: true } },
      doctor: { select: { id: true, name: true, email: true } },
    },
  });

  return sendSuccess(res, 200, updated, `Consultation status updated to ${newStatus}.`);
});

module.exports = { createConsultation, listConsultations, getConsultation, updateStatus };
