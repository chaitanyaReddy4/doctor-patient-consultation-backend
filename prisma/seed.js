// @ts-check
/**
 * Prisma seed script.
 * Run with: npx prisma db seed
 *
 * Creates:
 *  - 3 Doctors (with DoctorProfile)
 *  - 2 Patients
 *
 * All seed accounts use password: Password123!
 */

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

const SALT_ROUNDS = 10;

async function main() {
  console.log("🌱 Seeding database...");

  const hashedPassword = await bcrypt.hash("Password123!", SALT_ROUNDS);

  // ─── Doctors ────────────────────────────────────────────────────────────────
  const doctorData = [
    {
      name: "Dr. Alice Smith",
      email: "dr.smith@example.com",
      specialization: "Cardiology",
      yearsOfExperience: 12,
    },
    {
      name: "Dr. Bob Jones",
      email: "dr.jones@example.com",
      specialization: "Neurology",
      yearsOfExperience: 8,
    },
    {
      name: "Dr. Priya Patel",
      email: "dr.patel@example.com",
      specialization: "General Practice",
      yearsOfExperience: 5,
    },
  ];

  for (const doc of doctorData) {
    const user = await prisma.user.upsert({
      where: { email: doc.email },
      update: {},
      create: {
        name: doc.name,
        email: doc.email,
        password: hashedPassword,
        role: "DOCTOR",
        doctorProfile: {
          create: {
            specialization: doc.specialization,
            yearsOfExperience: doc.yearsOfExperience,
          },
        },
      },
    });
    console.log(`  ✅ Doctor seeded: ${user.name} <${user.email}>`);
  }

  // ─── Patients ────────────────────────────────────────────────────────────────
  const patientData = [
    { name: "Alice Patient", email: "alice@example.com" },
    { name: "Bob Patient", email: "bob@example.com" },
  ];

  for (const patient of patientData) {
    const user = await prisma.user.upsert({
      where: { email: patient.email },
      update: {},
      create: {
        name: patient.name,
        email: patient.email,
        password: hashedPassword,
        role: "PATIENT",
      },
    });
    console.log(`  ✅ Patient seeded: ${user.name} <${user.email}>`);
  }

  console.log("\n🎉 Seeding complete!");
  console.log("─────────────────────────────────────────────");
  console.log("  Seed credentials (all passwords: Password123!)");
  console.log("  Doctors:");
  doctorData.forEach((d) => console.log(`    • ${d.email}`));
  console.log("  Patients:");
  patientData.forEach((p) => console.log(`    • ${p.email}`));
  console.log("─────────────────────────────────────────────");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
