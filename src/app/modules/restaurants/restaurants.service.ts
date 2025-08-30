import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";

const create = async (data: any) => {
  const { name, address, whatsapp, instagram, description, productImage, menus } = data;

  if (!menus || menus.length < 1) {
    throw new ApiError(400, "At least one menu is required");
  }

  const restaurant = await prisma.restaurants.create({
    data: {
      name,
      address,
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

  return restaurant; // return the created restaurant
};

const getAll = async () => {
  return await prisma.restaurants.findMany();
};

const getById = async (id:string) => {
  const item = await prisma.restaurants.findUnique({ where: { id } });
  if (!item) throw new Error('Restaurants not found!');
  return item;
};

const update = async (id:string, data: any) => {
  return await prisma.restaurants.update({
    where: { id },
    data,
  });
};

const remove = async (id:string) => {
  return await prisma.restaurants.delete({ where: { id } });
};

export const restaurantsService = {
  create,
  getAll,
  getById,
  update,
  remove,
};