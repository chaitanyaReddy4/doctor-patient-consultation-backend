const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/auth.routes");
const doctorRoutes = require("./routes/doctor.routes");
const consultationRoutes = require("./routes/consultation.routes");
const { errorMiddleware } = require("./middleware/error.middleware");
const { sendError } = require("./utils/ApiResponse");

const app = express();

// ─── Security Middleware ──────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── Request Logging ──────────────────────────────────────────────────────────
app.use(morgan("dev"));

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Doctor-Patient Consultation API is running.",
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || "development",
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/auth", authRoutes);
app.use("/doctors", doctorRoutes);
app.use("/consultations", consultationRoutes);

// GET /profile is defined inside authRoutes as "/profile"
// We mount the auth router at root so /profile resolves correctly
app.use("/", authRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
});

// ─── Centralized Error Handler ────────────────────────────────────────────────
// MUST be last — 4 params signals Express this is an error handler
app.use(errorMiddleware);

module.exports = app;
