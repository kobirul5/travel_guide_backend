import { z } from "zod";

const createSchema = z.object({
  advertisementName: z.string().min(1, "Advertisement name is required!").optional(),
  companyName: z.string().optional(),
  address: z.string().min(1, "Address is required!").optional(),
  websiteLink: z.string().min(1, "Website link is required!").optional(),
  lat: z
    .string({ invalid_type_error: "Latitude must be a string!" })
    .optional(),
  lng: z
    .string({ invalid_type_error: "Longitude must be a string!" })
    .optional(),
  averageRating: z.number().optional(),
});

const updateSchema = z.object({
  advertisementName: z.string().optional(),
  companyName: z.string().optional(),
  address: z.string().optional(),
  websiteLink: z.string().optional(),
  lat: z.string().optional(),
  lng: z.string().optional(),
  images: z.array(z.string()).optional(),
  averageRating: z.number().optional(),
});

export const advertisementValidation = {
  createSchema,
  updateSchema,
};
