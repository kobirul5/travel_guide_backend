import { z } from "zod";

const createSchema = z.object({
  sponsorName: z.string().min(1, "Sponsor name is required!"),
  websiteLink: z.string().min(1, "Website link is required!"),
  price: z.string().min(1, "Price is required!"),
  category: z.string().min(1, "Category is required!"),
  logo: z.string().min(1, "Logo is required!"),
  address: z.string().min(1, "Address is required!"),
  lat: z.string({ invalid_type_error: "Lat must be a string!" }),
  lng: z.string({ invalid_type_error: "Lng must be a string!" }),
  phone: z.string().min(1, "Phone is required!"),
  facilities: z.array(z.string()).min(1, "At least one facility is required!"),
});

const updateSchema = z.object({
  sponsorName: z.string().optional(),
  category: z.string().optional(),
  websiteLink: z.string().optional(),
  price: z.string().optional(),
  logo: z.string().optional(),
  address: z.string().optional(),
  lat: z.string().optional(),
  lng: z.string().optional(),
  phone: z.string().optional(),
  facilities: z.array(z.string()).optional(),
});

export const sponsorValidation = {
  createSchema,
  updateSchema,
};
