import { z } from "zod";

const menuSchema = z.object({
  id: z.string().optional(),
  foodName: z.string().min(1, "Food name is required!"),
  price: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .refine((val) => val > 0, { message: "Price must be greater than 0" }),
  foodPicture: z.string(z.string()).optional(),
  items: z.array(z.string()).optional(),
});

const createSchema = z.object({
  name: z.string().min(1, "Restaurant name is required!"),
  address: z.string().min(1, "Address is required!"),
  lat: z.string({ invalid_type_error: "Lat must be a string!" }),
  lng: z.string({ invalid_type_error: "Lng must be a string!" }),
  whatsapp: z.string().min(1, "Whatsapp is required!"),
  instagram: z.string().min(1, "Instagram is required!"),
  description: z.string().optional(),
  productImage: z.string(z.string()).optional(),
  menus: z.array(menuSchema).min(1, "At least one menu is required!"),
});

const updateSchema = z.object({
  name: z.string().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  whatsapp: z.string().optional(),
  instagram: z.string().optional(),
  description: z.string().optional(),
  productImage: z.string(z.string()).optional(),
  menus: z.array(menuSchema).optional(),
});

export const restaurantsValidation = {
  createSchema,
  updateSchema,
};
