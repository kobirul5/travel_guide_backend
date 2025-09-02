import { z } from "zod";

const createSchema = z.object({
  sponsorName: z.string().min(1, "Sponsor name is required!"),
  category: z.string().min(1, "Category is required!"),
  address: z.string().min(1, "Address is required!"),
  phone: z.string().min(1, "Phone is required!"),
  facilities: z.array(z.string()).min(1, "At least one facility is required!")
});


const updateSchema = z.object({
  sponsorName: z.string().optional(),
  category: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  facilities: z.array(z.string()).optional(),
  images: z.array(z.string().url()).optional(),
});

export const sponsorServiceValidation = {
  createSchema,
  updateSchema,
};
