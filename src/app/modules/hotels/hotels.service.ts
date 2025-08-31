import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IHotelCreateInput } from "./hotel.interface";


const createHotelService = async ({data, userId}: {data: IHotelCreateInput, userId: string}) => {

  const { name, address, whatsapp, phone, instagram, description, hotelImage, rooms } = data;
  // const { roomName, beds, washrooms, pariking, gym, swimmingPool, wifi, ac, breakfast, price, roomPictures } = rooms[0];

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

const update = async (id: string, data: any) => {
  return await prisma.hotels.update({
    where: { id },
    data,
  });
};

const remove = async (id: string) => {
  return await prisma.hotels.delete({ where: { id } });
};

export const hotelsService = {
  createHotelService,
  getAll,
  getById,
  update,
  remove,
};