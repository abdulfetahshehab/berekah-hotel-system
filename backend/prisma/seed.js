import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.staff.upsert({
    where: { username: "admin" }, // which row to look for
    update: {}, // if found → do nothing
    create: {
      // if not found → insert
      staffId: "STF-001",
      name: "Abdulrahman Ahmed",
      username: "admin",
      password: hashedPassword,
      role: "ADMIN",
      phone: "0932173857",
      email: "admin@berekahhotel.com",
      status: "ACTIVE",
    },
  });

  console.log("✅ Admin staff seeded:", admin.username);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
