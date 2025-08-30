import { UserRole, UserStatus } from "@prisma/client";
import * as bcrypt from "bcrypt";
import config from "../../config";
import prisma from "../../shared/prisma";

export const initiateSuperAdmin = async () => {
  try {
    const email = "superadmin@seoagenciaseo.com";
    const hashedPassword = await bcrypt.hash(
      "123456789",
      Number(config.bcrypt_salt_rounds)
    );

    const existingUser = await prisma.user.findUnique({ where: { email , role: UserRole.ADMIN} });
    if (existingUser) {
      console.log("Super admin already exists");
      return;
    }

    await prisma.user.create({
      data: {
        email: email,
        phoneNumber: "1234567890",
        password: hashedPassword,
        status: UserStatus.ACTIVE,
        role: UserRole.ADMIN, // or SUPERADMIN if exists
      },
    });

    // await prisma.user.upsert({
    //   where: { email: email },
    //   update: {
    //     password: hashedPassword,
    //     status: UserStatus.ACTIVE,
    //     role: UserRole.ADMIN, // or SUPERADMIN if exists
    //   },
    //   create: {
    //     email: email,
    //     phoneNumber: "1234567890",
    //     password: hashedPassword,
    //     status: UserStatus.ACTIVE,
    //     role: UserRole.ADMIN, // or SUPERADMIN if exists
    //   },
    // });

    console.log("Super admin created or updated successfully");
  } catch (error) {
    console.error("Failed to initiate super admin:", error);
  }
};
