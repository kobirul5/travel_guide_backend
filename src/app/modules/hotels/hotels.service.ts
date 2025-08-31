import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IHotelCreateInput } from "./hotel.interface";
import { UserRole } from "@prisma/client";


const createHotelService = async ({data, userId}: {data: IHotelCreateInput, userId: string}) => {

  const { name, address, whatsapp, phone, instagram, description, hotelImage, rooms } = data;


  if (rooms && rooms.length < 1) {
    throw new ApiError(400, "At least one room is required");
  }

  const hotel = await prisma.hotels.create({
    data: {
      name,
      address,
      whatsapp,
      phone,
      instagram,
      description,
      hotelImage,
      rooms: rooms
        ? {
            create: rooms.map((room: any) => ({
              roomName: room.roomName,
              beds: room.beds,
              washrooms: room.washrooms,
              pariking: room.pariking || false,
              gym: room.gym || false,
              swimmingPool: room.swimmingPool || false,
              wifi: room.wifi || false,
              ac: room.ac || false,
              breakfast: room.breakfast || false,
              price: room.price,
              roomPictures: room.roomPictures || [],
            })),
          }
        : undefined,
    },
    include: {
      rooms: true, // return hotel + rooms
    },
  });

  return hotel;
};


const getAll = async () => {
  return await prisma.hotels.findMany();
};

const getById = async (id: string) => {
  const item = await prisma.hotels.findUnique({ where: { id } });
  if (!item) throw new ApiError(httpStatus.NOT_FOUND,'Hotels not found!');
  return item;
};

const updateHotelService = async ({
  hotelId,
  data,
  user,
}: {
  hotelId: string;
  data: any;
  user: any;
}) => {
  console.log(user);
  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.BAD_REQUEST,"Admin access required");
  }

  const { name, address, whatsapp, instagram, description, hotelImage, rooms } = data;

  // Fetch existing hotel with rooms
  const existingHotel = await prisma.hotels.findUnique({
    where: { id: hotelId },
    include: { rooms: true },
  });

  if (!existingHotel) throw new ApiError(httpStatus.NOT_FOUND,"Hotel not found");

  // Existing and incoming room IDs
  const existingRoomIds = existingHotel.rooms.map((r) => r.id);
  const incomingRoomIds = rooms.filter((r: any) => r.id).map((r: any) => r.id);

  // Rooms to delete
  const roomsToDelete = existingRoomIds.filter((id) => !incomingRoomIds.includes(id));

  // Build transaction
  const transaction: any[] = [];

  // Delete removed rooms
  if (roomsToDelete.length > 0) {
    transaction.push(
      prisma.hotelRoom.deleteMany({ where: { id: { in: roomsToDelete } } })
    );
  }

  // Update existing rooms or create new ones
  rooms.forEach((room: any) => {
    if (room.id) {
      transaction.push(
        prisma.hotelRoom.update({
          where: { id: room.id },
          data: {
            roomName: room.roomName,
            beds: room.beds,
            washrooms: room.washrooms,
            pariking: room.pariking || false,
            gym: room.gym || false,
            swimmingPool: room.swimmingPool || false,
            wifi: room.wifi || false,
            ac: room.ac || false,
            breakfast: room.breakfast || false,
            price: room.price,
            roomPictures: room.roomPictures || [],
          },
        })
      );
    } else {
      transaction.push(
        prisma.hotelRoom.create({
          data: {
            hotelId,
            roomName: room.roomName,
            beds: room.beds,
            washrooms: room.washrooms,
            pariking: room.pariking || false,
            gym: room.gym || false,
            swimmingPool: room.swimmingPool || false,
            wifi: room.wifi || false,
            ac: room.ac || false,
            breakfast: room.breakfast || false,
            price: room.price,
            roomPictures: room.roomPictures || [],
          },
        })
      );
    }
  });

  // Update hotel info
  transaction.push(
    prisma.hotels.update({
      where: { id: hotelId },
      data: { name, address, whatsapp, instagram, description, hotelImage },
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

const remove = async (id: string) => {
  return await prisma.hotels.delete({ where: { id } });
};

export const hotelsService = {
  createHotelService,
  getAll,
  getById,
  updateHotelService,
  remove,
};