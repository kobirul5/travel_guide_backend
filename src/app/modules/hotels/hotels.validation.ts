import { z } from "zod";

/** Common */
export const objectId = z
  .string({ required_error: "id is required" })
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

/** Room Schemas */
const roomCreateSchema = z.object({
  roomName: z.string().min(1, "roomName is required"),
  beds: z.number().int().nonnegative({ message: "beds must be >= 0" }),
  washrooms: z
    .number()
    .int()
    .nonnegative({ message: "washrooms must be >= 0" }),
  pariking: z.boolean().optional(), // defaults handled in service/DB
  gym: z.boolean().optional(),
  type: z.string().optional(),
  swimmingPool: z.boolean().optional(),
  wifi: z.boolean().optional(),
  ac: z.boolean().optional(),
  breakfast: z.boolean().optional(),
  price: z.number().positive({ message: "price must be > 0" }).optional(),
  roomPictures: z.array(z.string().url()).optional(), // [] by default in model
});

const roomUpdateSchema = z.object({
  roomName: z.string().min(1).optional(),
  beds: z.number().int().nonnegative().optional(),
  washrooms: z.number().int().nonnegative().optional(),
  pariking: z.boolean().optional(),
  gym: z.boolean().optional(),
  type: z.string().optional(),
  swimmingPool: z.boolean().optional(),
  wifi: z.boolean().optional(),
  ac: z.boolean().optional(),
  breakfast: z.boolean().optional(),
  price: z.number().positive().optional(),
  roomPictures: z.array(z.string().url()).optional(),
  hotelId: objectId.optional(), // allow moving a room to a different hotel if needed
});

/** Hotel Schemas */
const createSchema = z.object({
  name: z.string().min(1, { message: "Hotel name is required!" }),
  address: z.string().min(1, { message: "Hotel address is required!" }),
  lat: z.number({ invalid_type_error: "Lat must be a number!" }),
  lng: z.number({ invalid_type_error: "Lng must be a number!" }),
  whatsapp: z.string().min(1, { message: "Whatsapp number is required!" }),
  phone: z.string().min(1, { message: "Phone number is required!" }),
  instagram: z.string().min(1, { message: "Instagram username is required!" }),
  description: z.string().min(1, { message: "Description is required!" }),
  hotelImage: z.string().url({ message: "Hotel image must be a valid URL!" }),
  rooms: z
    .array(roomCreateSchema)
    .min(1, { message: "At least one room is required!" }),
});

const updateSchema = z.object({
  name: z.string().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  whatsapp: z.string().optional(),
  phone: z.string().optional(),
  instagram: z.string().optional(),
  description: z.string().optional(),
  hotelImage: z.string().url().optional(),
  // If you allow bulk upserts in update, you can accept creates here too.
  rooms: z.array(roomCreateSchema).optional(),
});

/** Params & Query */
const paramsWithId = z.object({ id: objectId });

const listQuery = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
});

/** Exports */
export const hotelsValidation = {
  createSchema,
  updateSchema,
  paramsWithId,
  listQuery,
};

export const roomsValidation = {
  createSchema: roomCreateSchema,
  updateSchema: roomUpdateSchema,
  paramsWithId,
};
