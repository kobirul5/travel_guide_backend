import { z } from "zod";

const createSchema = z.object({
  barName: z.string().min(1, "bars name is required!"),
  category: z.string().optional(),
  averageRating: z.number().optional(),
  address: z.string().min(1, "Address is required!"),
  phone: z.string().optional(),
  facilities: z.array(z.string()).optional(),
});

const updateSchema = z.object({
  barName: z.string().optional(),
  category: z.string().optional(),
  averageRating: z.number().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  facilities: z.array(z.string()).optional(),
});

export const barsValidation = {
  createSchema,
  updateSchema,
};
