const { prisma } = require("../config/db");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// ─── Helper: parse pagination ──────────────────────────────────────────────
const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

// ─── Helper: get consultation and verify user is assigned ──────────────────
const getAuthorizedConsultation = async (consultationId, userId) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
  });

  if (!consultation) {
    throw new ApiError(404, "Consultation not found.");
  }

  const isAssigned =
    consultation.patientId === userId || consultation.doctorId === userId;

  if (!isAssigned) {
    throw new ApiError(403, "You are not a participant in this consultation.");
  }

  return consultation;
};

// ─── POST /consultations/:id/messages ─────────────────────────────────────
/**
 * Send a message in a consultation.
 *
 * Rules:
 *  - User must be assigned patient or doctor (403 otherwise)
 *  - Consultation.status must be ACTIVE (400 otherwise)
 */
const sendMessage = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const consultationId = parseInt(req.params.id, 10);
  const { message } = req.body;

  const consultation = await getAuthorizedConsultation(consultationId, userId);

  if (consultation.status !== "ACTIVE") {
    throw new ApiError(
      400,
      `Messages can only be sent when the consultation is ACTIVE. Current status: "${consultation.status}".`
    );
  }

  const newMessage = await prisma.message.create({
    data: {
      consultationId,
      senderId: userId,
      message,
    },
    include: {
      sender: {
        select: { id: true, name: true, role: true },
      },
    },
  });

  return sendSuccess(res, 201, newMessage, "Message sent successfully.");
});

// ─── GET /consultations/:id/messages ──────────────────────────────────────
/**
 * Get paginated messages for a consultation (chronological ASC).
 * Includes sender name and role in each message.
 * Only assigned patient or doctor may view.
 */
const getMessages = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const consultationId = parseInt(req.params.id, 10);
  const { page, limit, skip } = parsePagination(req.query);

  // Verify authorization (throws 403/404 if needed)
  await getAuthorizedConsultation(consultationId, userId);

  const [total, messages] = await Promise.all([
    prisma.message.count({ where: { consultationId } }),
    prisma.message.findMany({
      where: { consultationId },
      skip,
      take: limit,
      orderBy: { createdAt: "asc" }, // chronological
      include: {
        sender: {
          select: { id: true, name: true, role: true },
        },
      },
    }),
  ]);

  return sendSuccess(
    res,
    200,
    {
      messages,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    },
    "Messages retrieved."
  );
});

module.exports = { sendMessage, getMessages };
