import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1, "Name is required!"),
  adress: z.string().min(1, "Address is required!"), 
  description: z.string().optional(),
  facilities: z.array(z.string().min(1)).optional(),
  culture: z.array(z.string().min(1)).optional(),
  youtubeLink: z.array(z.string().url("Invalid YouTube link URL")).optional(),                                            
  entryFee: z.number({ required_error: "Entry fee is required!" }).optional()          
});

const updateSchema = z.object({
  name: z.string().min(1, "Name cannot be empty").optional(),
  adress: z.string().min(1, "Address cannot be empty").optional(),
  description: z.string().optional(),
  facilities: z.array(z.string().min(1)).optional(),
  culture: z.array(z.string().min(1)).optional(),
  youtubeLink: z.array(z.string().url("Invalid YouTube link URL")).optional(),
  entryFee: z.number().optional()
});

export const touristSpotsValidation = {
  createSchema,
  updateSchema,
};
