import { Prisma, UserRole } from "@prisma/client";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IRestaurantCreateInput } from "./restaurants.interface";
import httpStatus from "http-status";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { haversine } from "../../../helpars/haversine";

type IGetAllOptions = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  search?: string;
};

const create = async (data: IRestaurantCreateInput) => {
  const {
    name,
    address,
    lat,
    lng,
    whatsapp,
    instagram,
    description,
    productImage,
    menus,
  } = data;

  if (!menus || menus.length < 1) {
    throw new ApiError(400, "At least one menu is required");
  }

  const convertNumberLat: number = lat
    ? parseFloat(data.lat as unknown as string)
    : 0;
  const convertNumberLang: number = lng
    ? parseFloat(data.lng as unknown as string)
    : 0;

  const restaurant = await prisma.restaurants.create({
    data: {
      name,
      address,
      lat: convertNumberLat,
      lng: convertNumberLang,
      whatsapp,
      instagram,
      description,
      productImage,
      menus: {
        create: menus.map((menu: any) => ({
          foodName: menu.foodName,
          price: menu.price,
          foodPicture: menu.foodPicture || [],
          items: menu.items || [],
        })),
      },
    },
    include: {
      menus: true, // return restaurant + menus
    },
  });

  return restaurant;
};

const getAll = async (userId: string, options: IGetAllOptions = {}) => {
  console.log(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const searchFilter: Prisma.RestaurantsWhereInput = options.search
    ? {
        OR: [
          { name: { contains: options.search, mode: "insensitive" } },
          { description: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  // 4 Fetch data
  const items = await prisma.restaurants.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
    include: { menus: true },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Restaurants not found!");
  }

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Restaurants not found!");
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

  // 5️Total count with same filter (for pagination)
  const total = await prisma.restaurants.count({ where: searchFilter });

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

export default getAll;

const getById = async (id: string, userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const item = await prisma.restaurants.findUnique({
    where: { id },
    include: {
      menus: true,
    },
  });
  if (!item) throw new ApiError(httpStatus.NOT_FOUND, "Restaurants not found!");

  return item;
};

const updateRestaurantService = async (id: string, data: any, user: any) => {
  if (!user || user.role !== "ADMIN") {
    throw new Error("Admin access required");
  }

  const {
    name,
    address,
    whatsapp,
    instagram,
    description,
    productImage,
    menus,
  } = data;

  const existingRestaurant = await prisma.restaurants.findUnique({
    where: { id },
    include: { menus: true },
  });

  if (!existingRestaurant) throw new Error("Restaurant not found");

  const existingMenuIds = existingRestaurant.menus.map((m) => m.id);
  const incomingMenuIds = menus.filter((m: any) => m.id).map((m: any) => m.id);

  const menusToDelete = existingMenuIds.filter(
    (id) => !incomingMenuIds.includes(id)
  );

     const convertNumberLat: number = data.lat ? parseFloat(data.lat as unknown as string) : 0
  const   convertNumberLang: number= data.lng ? parseFloat(data.lng as unknown as string) : 0


  await prisma.$transaction([
    //  Delete old menus if needed
    ...(menusToDelete.length > 0
      ? [
          prisma.restaurantMenu.deleteMany({
            where: { id: { in: menusToDelete } },
          }),
        ]
      : []),

    //  Update or Create menus
    ...menus.map((menu: any) => {
      if (menu.id) {
        return prisma.restaurantMenu.update({
          where: { id: menu.id },
          data: {
            foodName: menu.foodName,
            price: menu.price,
            foodPicture: menu.foodPicture || [],
            items: menu.items || [],
          },
        });
      } else {
        return prisma.restaurantMenu.create({
          data: {
            restaurantId: id,
            foodName: menu.foodName,
            price: menu.price,
            foodPicture: menu.foodPicture || [],
            items: menu.items || [],
          },
        });
      }
    }),

    //  Update restaurant info
    prisma.restaurants.update({
      where: { id },
      data: { name, address, whatsapp, instagram, description, productImage, lat: convertNumberLat, lng: convertNumberLang },
    }),
  ]);

  return prisma.restaurants.findUnique({
    where: { id },
    include: { menus: true },
  });
};

const remove = async ({ id, userId }: { id: string; userId: string }) => {
  const user = await prisma.user.findUnique({
    where: { id: userId, role: UserRole.ADMIN },
  });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "Admin User not found!");

  const existingRestaurant = await prisma.restaurants.findUnique({
    where: { id },
    include: { menus: true },
  });
  if (!existingRestaurant)
    throw new ApiError(httpStatus.NOT_FOUND, "Restaurants not found!");

  // Gather all images to delete
  let imagesToDelete: string[] = [];

  if (
    existingRestaurant.productImage &&
    existingRestaurant.productImage.length > 0
  ) {
    imagesToDelete = [
      existingRestaurant.productImage,
      ...existingRestaurant.menus.map((menu) => menu.foodPicture),
    ];
  }

  let deleted: any;

  for (const url of imagesToDelete) {
    deleted = await deleteImageFromDigitalOcean(url);
  }

  const deletedRestaurant = await prisma.restaurants.delete({
    where: { id },
  });

  return { imagesToDelete };
};

export const restaurantsService = {
  create,
  getAll,
  getById,
  updateRestaurantService,
  remove,
};
