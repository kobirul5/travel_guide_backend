import prisma from "../../../shared/prisma";


const create = async (data: any) => {
  return await prisma.hotels.create({ data });
};

const getAll = async () => {
  return await prisma.hotels.findMany();
};

const getById = async (id: string) => {
  const item = await prisma.hotels.findUnique({ where: { id } });
  if (!item) throw new Error('Hotels not found!');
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
  create,
  getAll,
  getById,
  update,
  remove,
};