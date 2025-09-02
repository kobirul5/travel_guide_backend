import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { ISponsorService } from "./sponsorService.interface ";


const create = async ({data, userId, file}:{ data: ISponsorService, userId: string; file?: Express.Multer.File}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND,'User not found!');
  if(user.role !== 'ADMIN') throw new ApiError(httpStatus.UNAUTHORIZED,'Unauthorized!, Only Admin can create!');





  return await prisma.sponsorService.create({ data });
};

const getAll = async () => {
  return await prisma.sponsorService.findMany();
};

const getById = async (id: string) => {
  const item = await prisma.sponsorService.findUnique({ where: { id } });
  if (!item) throw new Error('SponsorService not found!');
  return item;
};

const update = async (id: string, data: any) => {
  return await prisma.sponsorService.update({
    where: { id },
    data,
  });
};

const remove = async (id: string) => {
  return await prisma.sponsorService.delete({ where: { id } });
};

export const sponsorServiceService = {
  create,
  getAll,
  getById,
  update,
  remove,
};