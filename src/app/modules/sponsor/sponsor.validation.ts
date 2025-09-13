import { z } from "zod";

const createSchema = z.object({
  sponsorName: z.string().min(1, "Sponsor name is required!"),
  category: z.string().min(1, "Category is required!"),
  logo: z.string().min(1, "Logo is required!"),
  address: z.string().min(1, "Address is required!"),
  lat: z.number({ invalid_type_error: "Lat must be a number!" }),
  lng: z.number({ invalid_type_error: "Lng must be a number!" }),
  phone: z.string().min(1, "Phone is required!"),
  facilities: z.array(z.string()).min(1, "At least one facility is required!"),
});

const updateSchema = z.object({
  sponsorName: z.string().optional(),
  category: z.string().optional(),
  logo: z.string().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  phone: z.string().optional(),
  facilities: z.array(z.string()).optional(),
});

export const sponsorValidation = {
  createSchema,
  updateSchema,
};
