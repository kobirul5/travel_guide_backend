import { UserRole } from "@prisma/client";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IRestaurantCreateInput } from "./restaurants.interface";

const create = async (data: IRestaurantCreateInput) => {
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

  return restaurant;
};

const getAll = async () => {
  return await prisma.restaurants.findMany();
};

const getById = async (id: string) => {
  const item = await prisma.restaurants.findUnique({ where: { id } });
  if (!item) throw new Error('Restaurants not found!');
  return item;
};

// const updateRestaurantService = async (
//   id: string,
//   data: IRestaurantCreateInput,
//   user: any
// ) => {
//   if (!user || user.role !== UserRole.ADMIN) {
//     throw new ApiError(403, "You do not have permission to update this restaurant. Admin access required.");
//   }

//   const { name, address, whatsapp, instagram, description, productImage, menus } = data;

//   if (!menus || menus.length < 1) {
//     throw new ApiError(400, "At least one menu is required");
//   }

//   const existingRestaurant = await prisma.restaurants.findUnique({
//     where: { id },
//     include: { menus: true },
//   });

//   if (!existingRestaurant) {
//     throw new ApiError(404, "Restaurant not found");
//   }

//   const existingMenuIds = existingRestaurant.menus.map((m) => m.id);
//   const incomingMenuIds = menus.filter((m: any) => m.id).map((m: any) => m.id);

//   // Delete menus that are not in incoming data
//   const menusToDelete = existingMenuIds.filter((id) => !incomingMenuIds.includes(id));

//   await prisma.$transaction([
//     // Delete obsolete menus
//     menusToDelete.length > 0
//       ? prisma.restaurantMenu.deleteMany({ where: { id: { in: menusToDelete } } })
//       : prisma.$executeRaw`SELECT 1`, // placeholder to keep transaction array valid

//     // Upsert all incoming menus
//     ...menus.map((menu: any) => {
//       if (menu.id) {
//         // Update existing menu
//         return prisma.restaurantMenu.update({
//           where: { id: menu.id },
//           data: {
//             foodName: menu.foodName,
//             price: menu.price,
//             foodPicture: menu.foodPicture || [],
//             items: menu.items || [],
//           },
//         });
//       } else {
//         // Create new menu
//         return prisma.restaurantMenu.create({
//           data: {
//             restaurantId: id,
//             foodName: menu.foodName,
//             price: menu.price,
//             foodPicture: menu.foodPicture || [],
//             items: menu.items || [],
//           },
//         });
//       }
//     }),

//     // Update restaurant info
//     prisma.restaurants.update({
//       where: { id },
//       data: {
//         name,
//         address,
//         whatsapp,
//         instagram,
//         description,
//         productImage,
//       },
//       include: { menus: true },
//     }),
//   ]);

//   // Return updated restaurant with menus
//   return prisma.restaurants.findUnique({
//     where: { id },
//     include: { menus: true },
//   });
// };

const updateRestaurantService = async (id: string, data: any, user: any) => {
  if (!user || user.role !== "ADMIN") {
    throw new Error("Admin access required");
  }

  const { name, address, whatsapp, instagram, description, productImage, menus } = data;

  const existingRestaurant = await prisma.restaurants.findUnique({
    where: { id },
    include: { menus: true },
  });

  if (!existingRestaurant) throw new Error("Restaurant not found");

  const existingMenuIds = existingRestaurant.menus.map((m) => m.id);
  const incomingMenuIds = menus.filter((m: any) => m.id).map((m: any) => m.id);

  const menusToDelete = existingMenuIds.filter((id) => !incomingMenuIds.includes(id));

  await prisma.$transaction([
    // ✅ Delete old menus if needed
    ...(menusToDelete.length > 0
      ? [prisma.restaurantMenu.deleteMany({ where: { id: { in: menusToDelete } } })]
      : []),

    // ✅ Update or Create menus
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

    // ✅ Update restaurant info
    prisma.restaurants.update({
      where: { id },
      data: { name, address, whatsapp, instagram, description, productImage },
    }),
  ]);

  return prisma.restaurants.findUnique({
    where: { id },
    include: { menus: true },
  });
};


const remove = async (id: string) => {
  return await prisma.restaurants.delete({ where: { id } });
};

export const restaurantsService = {
  create,
  getAll,
  getById,
  updateRestaurantService,
  remove,
};