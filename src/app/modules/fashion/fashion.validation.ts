import { z } from "zod";

const createSchema = z.object({
  fashionName: z.string().min(1, "fashion name is required!"),
  category: z.string().optional(),
  averageRating: z.number().optional(),
  address: z.string().min(1, "Address is required!"),
  lat: z.number({ invalid_type_error: "Lat must be a number!" }),
  lng: z.number({ invalid_type_error: "Lng must be a number!" }),
  phone: z.string().optional(),
  facilities: z.array(z.string()).optional(),
});

const updateSchema = z.object({
  fashionName: z.string().optional(),
  category: z.string().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  phone: z.string().optional(),
  facilities: z.array(z.string()).optional(),
});

export const fashionValidation = {
  createSchema,
  updateSchema,
};
