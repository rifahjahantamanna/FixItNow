import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // ── 1. Admin user ──────────────────────────────
  const adminEmail = "admin@fixitnow.com";
  const adminPassword = "Admin@123";
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Platform Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  console.log("✅ Admin created:", admin.email);

  // ── 2. Categories ──────────────────────────────
  const categoryNames = ["Plumbing", "Electrical", "Cleaning", "Painting"];

  for (const name of categoryNames) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} services` },
    });
  }

  console.log("✅ Categories seeded:", categoryNames.join(", "));

  // ── 3. Sample technician (optional but useful for testing bookings) ──
  const techEmail = "tech1@fixitnow.com";
  const techPassword = "Tech@123";
  const hashedTechPassword = await bcrypt.hash(techPassword, 10);

  const techUser = await prisma.user.upsert({
    where: { email: techEmail },
    update: {},
    create: {
      name: "Rahim Uddin",
      email: techEmail,
      password: hashedTechPassword,
      role: "TECHNICIAN",
    },
  });

  const techProfile = await prisma.technicianProfile.upsert({
    where: { userId: techUser.id },
    update: {},
    create: {
      userId: techUser.id,
      bio: "Experienced plumber, 5+ years",
      skills: ["plumbing", "pipe fitting"],
      experience: 5,
      hourlyRate: 500,
    },
  });

  const plumbingCategory = await prisma.category.findUnique({
    where: { name: "Plumbing" },
  });

  if (plumbingCategory) {
    await prisma.service.upsert({
      where: { id: "seed-service-plumbing-1" }, // won't match on first run, that's fine
      update: {},
      create: {
        id: "seed-service-plumbing-1",
        title: "Leak Repair",
        description: "Fix leaking pipes and faucets",
        price: 800,
        categoryId: plumbingCategory.id,
        technicianProfileId: techProfile.id,
      },
    }).catch(() => {
      // if a fixed id conflicts with uuid default generation elsewhere, ignore for seed purposes
    });
  }

  console.log("✅ Sample technician + service seeded:", techUser.email);

  console.log("\n--- CREDENTIALS FOR TESTING ---");
  console.log(`Admin    → ${adminEmail} / ${adminPassword}`);
  console.log(`Technician → ${techEmail} / ${techPassword}`);
  console.log("-------------------------------\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });