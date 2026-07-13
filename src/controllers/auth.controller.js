const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { prisma } = require("../config/db");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

const SALT_ROUNDS = 10;
const JWT_EXPIRY = "7d";

// ─── Helper: strip password from user object ────────────────────────────────
const sanitizeUser = (user) => {
  const { password, ...safeUser } = user;
  return safeUser;
};

// ─── POST /auth/register ─────────────────────────────────────────────────────
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, specialization, yearsOfExperience } = req.body;

  // Check for duplicate email
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Build create payload
  const createData = {
    name,
    email,
    password: hashedPassword,
    role,
  };

  // If registering as DOCTOR, optionally create DoctorProfile inline
  if (role === "DOCTOR") {
    createData.doctorProfile = {
      create: {
        specialization: specialization || "Not specified",
        yearsOfExperience: yearsOfExperience !== undefined ? Number(yearsOfExperience) : 0,
      },
    };
  }

  const user = await prisma.user.create({
    data: createData,
    include: {
      doctorProfile: role === "DOCTOR",
    },
  });

  return sendSuccess(res, 201, sanitizeUser(user), "Account created successfully.");
});

// ─── POST /auth/login ─────────────────────────────────────────────────────────
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user by email
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    // Use identical message to prevent user enumeration
    throw new ApiError(401, "Invalid email or password.");
  }

  // Compare password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  // Sign JWT
  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );

  return sendSuccess(
    res,
    200,
    {
      token,
      user: sanitizeUser(user),
    },
    "Login successful."
  );
});

// ─── GET /profile ─────────────────────────────────────────────────────────────
const getProfile = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      doctorProfile: true, // null for PATIENT — Prisma handles this cleanly
    },
  });

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return sendSuccess(res, 200, sanitizeUser(user), "Profile retrieved.");
});

module.exports = { register, login, getProfile };
