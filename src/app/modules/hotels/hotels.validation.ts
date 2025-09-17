import { z } from "zod";

/** Common */
export const objectId = z
  .string({ required_error: "id is required" })
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

/** Room Schemas */
const roomCreateSchema = z.object({
  roomName: z.string().min(1, "roomName is required"),
  beds: z.coerce.number().int().nonnegative({ message: "beds must be >= 0" }),
  washrooms: z
    .coerce.number()
    .int()
    .nonnegative({ message: "washrooms must be >= 0" }),
  pariking: z.coerce.boolean().optional(),
  gym: z.coerce.boolean().optional(),
  type: z.string().optional(),
  swimmingPool: z.coerce.boolean().optional(),
  wifi: z.coerce.boolean().optional(),
  ac: z.coerce.boolean().optional(),
  breakfast: z.coerce.boolean().optional(),
  price: z.coerce.number().positive({ message: "price must be > 0" }).optional(),
  roomPictures: z
    .union([
      z.array(z.string().url()),
      z
        .string()
        .transform((val) => {
          try {
            return JSON.parse(val); // যদি stringified array আসে
          } catch {
            return [val]; // একটাই string হলে array বানিয়ে দিবে
          }
        }),
    ])
    .optional(),
});

const roomUpdateSchema = roomCreateSchema.partial().extend({
  hotelId: objectId.optional(),
});

/** Hotel Schemas */
const createSchema = z.object({
  name: z.string().min(1, { message: "Hotel name is required!" }),
  address: z.string().min(1, { message: "Hotel address is required!" }),
  lat: z.coerce.number({ invalid_type_error: "Lat must be a number!" }),
  lng: z.coerce.number({ invalid_type_error: "Lng must be a number!" }),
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
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  whatsapp: z.string().optional(),
  phone: z.string().optional(),
  instagram: z.string().optional(),
  description: z.string().optional(),
  hotelImage: z.string().url().optional(),
  rooms: z.array(roomCreateSchema).optional(),
});

/** Params & Query */
const paramsWithId = z.object({ id: objectId });

const listQuery = z.object({
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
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
