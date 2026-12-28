import "dotenv/config";
import bcrypt from "bcrypt";

import prisma from "../config/prisma.js";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  throw new Error("ADMIN_INITIAL_PASSWORD is missing from .env");
}

const administrators = [
  { fullName: "Santosh Narayanam", username: "santosh.narayanam" },
  { fullName: "Vinod Kumar", username: "vinod.kumar" },
  { fullName: "Bharadwaj Banti", username: "bharadwaj.banti" },
  { fullName: "Lokeshvar", username: "lokeshvar" },
  { fullName: "Uday Kumar", username: "uday.kumar" },
  { fullName: "Karthik", username: "karthik" },
];

const createAdmins = async () => {
  try {
    const existingAdmins = await prisma.user.findMany({
      where: {
        username: {
          in: administrators.map((admin) => admin.username),
        },
      },
      select: { username: true },
    });

    if (existingAdmins.length > 0) {
      throw new Error(
        `These usernames already exist: ${existingAdmins
          .map((admin) => admin.username)
          .join(", ")}. No accounts were created.`,
      );
    }

    const credentials = [];

    await prisma.$transaction(async (transaction) => {
      for (const admin of administrators) {
        const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

        await transaction.user.create({
          data: {
            ...admin,
            email: ADMIN_EMAIL,
            passwordHash,
            role: "ADMIN",
          },
        });

        credentials.push({
          ...admin,
          email: ADMIN_EMAIL
        });
      }
    });

    console.log("\nAll administrator accounts created successfully.\n");
    console.table(credentials);

    console.log(
      "\nSave these credentials securely. The passwords will not be displayed again.",
    );
  } catch (error) {
    console.error("Admin provisioning failed:", error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

createAdmins();
