import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IHotelCreateInput } from "./hotel.interface";
import { HotelType, Prisma, UserRole } from "@prisma/client";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";
import { haversine } from "../../../helpars/haversine";

type IGetAllOptions = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  search?: string;
};

// const createHotelService = async ({ data, userId }: { data: IHotelCreateInput, userId: string }) => {

//   const { name, address, lat, lng, whatsapp, phone, instagram, description, hotelImage, rooms, type } = data;

//   if (rooms && rooms.length < 1) {
//     throw new ApiError(400, "At least one room is required");
//   }

//   if (type !== HotelType.HOTEL && type !== HotelType.POSADAS) {
//     throw new ApiError(400, "Type must be either 'HOTEL' or 'POSADAS'");
//   }

//   const hotel = await prisma.hotels.create({
//     data: {
//       name,
//       address,
//       lat,
//       lng,
//       whatsapp,
//       phone,
//       instagram,
//       type,
//       description,
//       hotelImage,
//       rooms: rooms
//         ? {
//           create: rooms.map((room: any) => ({
//             roomName: room.roomName,
//             beds: room.beds,
//             washrooms: room.washrooms,
//             pariking: room.pariking || false,
//             gym: room.gym || false,
//             swimmingPool: room.swimmingPool || false,
//             wifi: room.wifi || false,
//             ac: room.ac || false,
//             breakfast: room.breakfast || false,
//             price: room.price,
//             roomPictures: room.roomPictures || [],
//           })),
//         }
//         : undefined,
//     },
//     include: {
//       rooms: true, // return hotel + rooms
//     },
//   });

//   return hotel;
// };

const createHotelService = async ({
  data,
  userId,
}: {
  data: IHotelCreateInput;
  userId: string;
}) => {
  const {
    name,
    address,
    lat,
    lng,
    whatsapp,
    phone,
    instagram,
    description,
    hotelImage,
    rooms,
    type,
  } = data;

  if (rooms && rooms.length < 1) {
    throw new ApiError(400, "At least one room is required");
  }

  if (type !== HotelType.HOTEL && type !== HotelType.POSADAS) {
    throw new ApiError(400, "Type must be either 'HOTEL' or 'POSADAS'");
  }

  // helper functions for conversion
  const parseBoolean = (val: any) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "string") return val.toLowerCase() === "true";
    return false;
  };

  const parseNumber = (val: any) => {
    if (typeof val === "number") return val;
    if (typeof val === "string") return Number(val);
    return 0;
  };

  const parseArray = (val: any) => {
    if (Array.isArray(val)) return val;
    if (typeof val === "string") {
      try {
        return JSON.parse(val); // stringified array
      } catch {
        return [val];
      }
    }
    return [];
  };

  const convertNumberLat: number = lat
    ? parseFloat(data.lat as unknown as string)
    : 0;
  const convertNumberLang: number = lng
    ? parseFloat(data.lng as unknown as string)
    : 0;

  const hotel = await prisma.hotels.create({
    data: {
      name,
      address,
      lat: convertNumberLat,
      lng: convertNumberLang,
      whatsapp,
      phone,
      instagram,
      type,
      description,
      hotelImage,
      rooms: rooms
        ? {
            create: rooms.map((room: any) => ({
              roomName: room.roomName,
              beds: parseNumber(room.beds),
              washrooms: parseNumber(room.washrooms),
              pariking: parseBoolean(room.pariking),
              gym: parseBoolean(room.gym),
              swimmingPool: parseBoolean(room.swimmingPool),
              wifi: parseBoolean(room.wifi),
              ac: parseBoolean(room.ac),
              breakfast: parseBoolean(room.breakfast),
              price: parseNumber(room.price),
              roomPictures: parseArray(room.roomPictures),
            })),
          }
        : undefined,
    },
    include: {
      rooms: true,
    },
  });

  return hotel;
};

const getAllHotelsAndPosadas = async (
  userId: string,
  options: IGetAllOptions = {}
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const searchFilter: Prisma.HotelsWhereInput = options.search
    ? {
        OR: [
          { name: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
          { description: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  const items = await prisma.hotels.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
    include: { rooms: true },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Hotels not found!");
  }

  //  Add distance
  const itemsWithDistance = items.map((rest) => {
    const distance = haversine(
      { lat: user.lat, lng: user.lng }, // user location
      { lat: rest.lat, lng: rest.lng } // restaurant location
    );

    return {
      ...rest,
      distance: Number(distance.toFixed(2)), // 2 decimal এ round
    };
  });

  const total = await prisma.hotels.count({ where: searchFilter });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: itemsWithDistance,
  };
};
const getAllPosadas = async (userId: string, options: IGetAllOptions = {}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const searchFilter: Prisma.HotelsWhereInput = {
    type: HotelType.POSADAS, // filter by type
    ...(options.search
      ? {
          OR: [
            { name: { contains: options.search, mode: "insensitive" } },
            { address: { contains: options.search, mode: "insensitive" } },
            { description: { contains: options.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const items = await prisma.hotels.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
    include: { rooms: true },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Hotels not found!");
  }

  const total = await prisma.hotels.count({ where: searchFilter });

  //  Add distance
  const itemsWithDistance = items.map((rest) => {
    const distance = haversine(
      { lat: user.lat, lng: user.lng }, // user location
      { lat: rest.lat, lng: rest.lng } // restaurant location
    );

    return {
      ...rest,
      distance: Number(distance.toFixed(2)), // 2 decimal এ round
    };
  });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: itemsWithDistance,
  };
};
const getAllHotels = async (userId: string, options: IGetAllOptions = {}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const searchFilter: Prisma.HotelsWhereInput = {
    type: HotelType.HOTEL, // filter by type
    ...(options.search
      ? {
          OR: [
            { name: { contains: options.search, mode: "insensitive" } },
            { address: { contains: options.search, mode: "insensitive" } },
            { description: { contains: options.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const items = await prisma.hotels.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
    include: { rooms: true },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Hotels not found!");
  }

  //  Add distance
  const itemsWithDistance = items.map((rest) => {
    const distance = haversine(
      { lat: user.lat, lng: user.lng }, // user location
      { lat: rest.lat, lng: rest.lng } // restaurant location
    );

    return {
      ...rest,
      distance: Number(distance.toFixed(2)), // 2 decimal এ round
    };
  });

  const total = await prisma.hotels.count({ where: searchFilter });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: itemsWithDistance,
  };
};

const getById = async ({
  hotelId,
  userId,
}: {
  hotelId: string;
  userId: string;
}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const item = await prisma.hotels.findUnique({
    where: { id: hotelId },
    include: { rooms: true },
  });
  if (!item) throw new ApiError(httpStatus.NOT_FOUND, "Hotels not found!");
  return item;
};

// const updateHotelService = async ({
//   hotelId,
//   data,
//   user,
// }: {
//   hotelId: string;
//   data: any;
//   user: any;
// }) => {
//   console.log(user);
//   if (!user || user.role !== UserRole.ADMIN) {
//     throw new ApiError(httpStatus.BAD_REQUEST, "Admin access required");
//   }

//   const { name, address, whatsapp, instagram, description, hotelImage, rooms } = data;

//   // Fetch existing hotel with rooms
//   const existingHotel = await prisma.hotels.findUnique({
//     where: { id: hotelId },
//     include: { rooms: true },
//   });

//   if (!existingHotel) throw new ApiError(httpStatus.NOT_FOUND, "Hotel not found");

//   // Existing and incoming room IDs
//   const existingRoomIds = existingHotel.rooms.map((r) => r.id);
//   const incomingRoomIds = rooms.filter((r: any) => r.id).map((r: any) => r.id);

//   // Rooms to delete
//   const roomsToDelete = existingRoomIds.filter((id) => !incomingRoomIds.includes(id));

//   // Build transaction
//   const transaction: any[] = [];

//   // Delete removed rooms
//   if (roomsToDelete.length > 0) {
//     transaction.push(
//       prisma.hotelRoom.deleteMany({ where: { id: { in: roomsToDelete } } })
//     );
//   }

//   // Update existing rooms or create new ones
//   rooms.forEach((room: any) => {
//     if (room.id) {
//       transaction.push(
//         prisma.hotelRoom.update({
//           where: { id: room.id },
//           data: {
//             roomName: room.roomName,
//             beds: room.beds,
//             washrooms: room.washrooms,
//             pariking: room.pariking || false,
//             gym: room.gym || false,
//             swimmingPool: room.swimmingPool || false,
//             wifi: room.wifi || false,
//             ac: room.ac || false,
//             breakfast: room.breakfast || false,
//             price: room.price,
//             roomPictures: room.roomPictures || [],
//           },
//         })
//       );
//     } else {
//       transaction.push(
//         prisma.hotelRoom.create({
//           data: {
//             hotelId,
//             roomName: room.roomName,
//             beds: room.beds,
//             washrooms: room.washrooms,
//             pariking: room.pariking || false,
//             gym: room.gym || false,
//             swimmingPool: room.swimmingPool || false,
//             wifi: room.wifi || false,
//             ac: room.ac || false,
//             breakfast: room.breakfast || false,
//             price: room.price,
//             roomPictures: room.roomPictures || [],
//           },
//         })
//       );
//     }
//   });

//   // Update hotel info
//   transaction.push(
//     prisma.hotels.update({
//       where: { id: hotelId },
//       data: { name, address, whatsapp, instagram, description, hotelImage },
//     })
//   );

//   // Execute transaction
//   await prisma.$transaction(transaction);

//   // Return updated hotel with rooms
//   return prisma.hotels.findUnique({
//     where: { id: hotelId },
//     include: { rooms: true },
//   });
// };

const updateHotelService = async ({
  hotelId,
  data,
  user,
}: {
  hotelId: string;
  data: any;
  user: any;
}) => {
  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Admin access required");
  }

  const { name, address, whatsapp, instagram, description, hotelImage, rooms } =
    data;

  // Fetch existing hotel with rooms
  const existingHotel = await prisma.hotels.findUnique({
    where: { id: hotelId },
    include: { rooms: true },
  });

  if (!existingHotel)
    throw new ApiError(httpStatus.NOT_FOUND, "Hotel not found");

  // Existing and incoming room IDs
  const existingRoomIds = existingHotel.rooms.map((r) => r.id);
  const incomingRoomIds =
    rooms?.filter((r: any) => r.id).map((r: any) => r.id) || [];

  // Rooms to delete
  const roomsToDelete = existingRoomIds.filter(
    (id) => !incomingRoomIds.includes(id)
  );

  // Helper parsers
  const parseBoolean = (val: any) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "string") return val.toLowerCase() === "true";
    return false;
  };
  const parseNumber = (val: any) => {
    if (typeof val === "number") return val;
    if (typeof val === "string") return Number(val);
    return 0;
  };
  const parseArray = (val: any) => {
    if (Array.isArray(val)) return val;
    if (typeof val === "string") {
      try {
        return JSON.parse(val);
      } catch {
        return [val];
      }
    }
    return [];
  };

  // Build transaction
  const transaction: any[] = [];

  // Delete removed rooms
  if (roomsToDelete.length > 0) {
    transaction.push(
      prisma.hotelRoom.deleteMany({ where: { id: { in: roomsToDelete } } })
    );
  }

  // Update existing rooms or create new ones
  if (rooms && rooms.length > 0) {
    rooms.forEach((room: any) => {
      const roomData = {
        roomName: room.roomName,
        beds: parseNumber(room.beds),
        washrooms: parseNumber(room.washrooms),
        pariking: parseBoolean(room.pariking),
        gym: parseBoolean(room.gym),
        swimmingPool: parseBoolean(room.swimmingPool),
        wifi: parseBoolean(room.wifi),
        ac: parseBoolean(room.ac),
        breakfast: parseBoolean(room.breakfast),
        price: parseNumber(room.price),
        roomPictures: parseArray(room.roomPictures),
      };

      if (room.id) {
        transaction.push(
          prisma.hotelRoom.update({
            where: { id: room.id },
            data: roomData,
          })
        );
      } else {
        transaction.push(
          prisma.hotelRoom.create({
            data: {
              hotelId,
              ...roomData,
            },
          })
        );
      }
    });
  }

  const convertNumberLat: number = data.lat
    ? parseFloat(data.lat as unknown as string)
    : 0;
  const convertNumberLang: number = data.lng
    ? parseFloat(data.lng as unknown as string)
    : 0;

  // Update hotel info
  transaction.push(
    prisma.hotels.update({
      where: { id: hotelId },
      data: {
        name,
        address,
        whatsapp,
        instagram,
        description,
        hotelImage,
        lat: convertNumberLat,
        lng: convertNumberLang,
      },
    })
  );

  // Execute transaction
  await prisma.$transaction(transaction);

  // Return updated hotel with rooms
  return prisma.hotels.findUnique({
    where: { id: hotelId },
    include: { rooms: true },
  });
};

const deleteHotelService = async ({
  hotelId,
  userId,
}: {
  hotelId: string;
  userId: string;
}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.NOT_FOUND, "Admin User not found!");
  }

  // 2️ Check hotel exists & include rooms
  const existingHotel = await prisma.hotels.findUnique({
    where: { id: hotelId },
    include: { rooms: true },
  });

  if (!existingHotel)
    throw new ApiError(httpStatus.NOT_FOUND, "Hotel not found!");

  // 3️ Gather all images to delete
  let imagesToDelete: string[] = [];

  if (existingHotel.hotelImage) {
    imagesToDelete.push(existingHotel.hotelImage);
  }

  existingHotel.rooms.forEach((room) => {
    if (room.roomPictures && room.roomPictures.length > 0) {
      imagesToDelete.push(...room.roomPictures);
    }
  });

  // 4️Delete images from DigitalOcean
  for (const url of imagesToDelete) {
    await deleteImageFromDigitalOcean(url);
  }

  // 5️ Delete hotel (cascade deletes rooms if schema has onDelete: Cascade)
  await prisma.hotels.delete({ where: { id: hotelId } });

  return {
    success: true,
    message: "Hotel and all related rooms removed successfully",
    imagesDeleted: imagesToDelete,
  };
};

export const hotelsService = {
  createHotelService,
  getAllHotelsAndPosadas,
  getById,
  updateHotelService,
  deleteHotelService,
  getAllPosadas,
  getAllHotels,
};
