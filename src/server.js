require("dotenv").config();

const app = require("./app");
const { connectDB } = require("./config/db");

const PORT = process.env.PORT || 5000;

/**
 * Bootstrap the server:
 *  1. Verify database connection
 *  2. Start HTTP server
 */
const startServer = async () => {
  // Verify DB before accepting traffic
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log("─────────────────────────────────────────────────────");
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🏥 Doctor-Patient Consultation API`);
    console.log(`📄 Environment: ${process.env.NODE_ENV || "development"}`);
    console.log("─────────────────────────────────────────────────────");
    console.log(`  GET  http://localhost:${PORT}/health`);
    console.log(`  POST http://localhost:${PORT}/auth/register`);
    console.log(`  POST http://localhost:${PORT}/auth/login`);
    console.log(`  GET  http://localhost:${PORT}/profile`);
    console.log(`  GET  http://localhost:${PORT}/doctors`);
    console.log(`  GET  http://localhost:${PORT}/consultations`);
    console.log("─────────────────────────────────────────────────────");
  });

  // Graceful shutdown handlers
  const shutdown = (signal) => {
    console.log(`\n${signal} received — shutting down gracefully...`);
    server.close(() => {
      console.log("✅ HTTP server closed.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Handle unhandled promise rejections
  process.on("unhandledRejection", (reason) => {
    console.error("❌ Unhandled Promise Rejection:", reason);
    process.exit(1);
  });
};

startServer();
