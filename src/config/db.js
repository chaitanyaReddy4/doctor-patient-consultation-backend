const { PrismaClient } = require("@prisma/client");

// Singleton Prisma client — reuse across the entire application
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["error"],
});

/**
 * Test the database connection.
 * Called once at server startup — exits process on failure so the
 * server never starts against an unreachable database.
 */
const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("✅ MySQL database connected via Prisma");
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = { prisma, connectDB };
