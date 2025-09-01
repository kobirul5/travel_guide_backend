import prisma from "../../../shared/prisma";

const create = async (data: any) => {
  return await prisma.touristSpot.create({ data });
};

const getAll = async () => {
  return await prisma.touristSpot.findMany();
};

const getById = async (id:string) => {
  const item = await prisma.touristSpot.findUnique({ where: { id } });
  if (!item) throw new Error('touristSpot not found!');
  return item;
};


const update = async (id: string, data: any) => {
  return await prisma.touristSpot.update({
    where: { id },
    data,
  });
};

const remove = async (id: string) => {
  return await prisma.touristSpot.delete({ where: { id } });
};

export const touristSpotService = {
  create,
  getAll,
  getById,
  update,
  remove,
};