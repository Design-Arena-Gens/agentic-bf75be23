import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

async function main() {
  const adminLogin = "admin";

  const adminExists = await prisma.user.findUnique({
    where: { login: adminLogin },
  });

  if (adminExists) {
    console.log("Admin foydalanuvchi allaqachon mavjud.");
    return;
  }

  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.user.create({
    data: {
      login: adminLogin,
      passwordHash,
      firstName: "Super",
      lastName: "Admin",
      role: "ADMIN",
    },
  });

  console.log(
    "Admin foydalanuvchi yaratildi. Login: admin Parol: admin123 (o'zgartiring).",
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
