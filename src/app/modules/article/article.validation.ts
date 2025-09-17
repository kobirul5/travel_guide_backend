import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1, "Beache name is required!"),
  details: z.string().optional(),
  address: z.string().min(1, "Address is required!"),
  lat: z.number({ invalid_type_error: "Lat must be a number!" }),
  lng: z.number({ invalid_type_error: "Lng must be a number!" }),
});

const updateSchema = z.object({
  name: z.string().optional(),
  details: z.string().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

export const articleValidation = {
  createSchema,
  updateSchema,
};
