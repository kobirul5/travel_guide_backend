import { z } from "zod";

const CreateUserValidationSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().email("Invalid email address"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  country: z.string().min(1, "Country is required"),
  lat: z.number({ invalid_type_error: "Lat must be a number!" }),
  lng: z.number({ invalid_type_error: "Lng must be a number!" }),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

const updateUserSchema = z.object({
  fullName: z.string().optional(),
  // email: z.string().email("Invalid email address").optional(),
  phoneNumber: z.string().optional(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long")
    .optional(),
  gender: z.string().optional(),
  country: z.string().optional(),
  address: z.string().optional(),
  drivingLicenseNo: z.string().optional(),
  vehiclesNumber: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  fcmToken: z.string().optional(),
  profileImage: z.string().optional(),
  about: z.string().optional(),
  otp: z.number().optional(),
  otpExpiresAt: z.date().optional(),
  // role: z.enum(["USER", "ADMIN"]).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "BANNED"]).optional(),
});

export const UserValidation = {
  CreateUserValidationSchema,
  updateUserSchema,
};
