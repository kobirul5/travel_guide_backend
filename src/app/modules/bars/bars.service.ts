import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import {
  ICreatebarsParams,
  IGetAllOptions,
  Ibars,
  UpdatebarsParams,
} from "./bars.interface";
import { fileUploader } from "../../../helpars/fileUploader";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";
import { haversine } from "../../../helpars/haversine";

/**
 * Create bars
 */
const createbars = async ({ data, userId, imagesFiles }:any) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");
  if (user.role !== "ADMIN")
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "Unauthorized! Only Admin can create!"
    );

  if (!imagesFiles || imagesFiles.length === 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Image is required.");
  }

  //  Only take first image
  const uploaded = await fileUploader.uploadToDigitalOcean(imagesFiles[0]);

  const dataToSave:any = {
    ...data,
    averageRating: data.averageRating ? parseFloat(data.averageRating as unknown as string) : 0,
    lat: data.lat ? parseFloat(data.lat as unknown as string) : 0,
    lng: data.lng ? parseFloat(data.lng as unknown as string) : 0,
    images: uploaded.Location, // single string
  };

  const created = await prisma.bars.create({ data: dataToSave });
  if (!created) {
    throw new ApiError(500, "Failed to create bars.");
  }

  return created;
};

/**
 * Get all bars (with pagination + search)
 */
const getAllbars = async (options: IGetAllOptions = {}, userId: string) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const searchFilter: Prisma.BarsWhereInput = options.search
    ? {
        OR: [
          { barName: { contains: options.search, mode: "insensitive" } },
          { category: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
          { phone: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  const items = await prisma.bars.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: "desc" },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "barss not found!");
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

  const total = await prisma.bars.count({ where: searchFilter });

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

/**
 * Get bars by ID
 */
const getbarsById = async (id: string) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "bars ID is required");
  }

  const item = await prisma.bars.findUnique({
    where: { id },
  });

  if (!item) {
    throw new ApiError(httpStatus.NOT_FOUND, "bars not found!");
  }

  return item;
};

/**
 * Update bars
 */
const updatebars = async ({
  id,
  parsedData,
  imagesFiles,
}: any) => {
  const existing = await prisma.bars.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "bars not found.");
  }

  let finalImage = existing.images; // keep old if no new upload

  if (imagesFiles && imagesFiles.length > 0) {
    // Delete old image
    if (existing.images) {
      await deleteImageFromDigitalOcean(existing.images);
    }

    // Upload new image
    const uploaded = await fileUploader.uploadToDigitalOcean(imagesFiles[0]);
    finalImage = uploaded.Location;
  }

  const dataToUpdate: any = {
    ...parsedData,
    averageRating: parsedData.averageRating ? parseFloat(parsedData.averageRating as unknown as string) : existing.averageRating,
    lat: parsedData.lat ? parseFloat(parsedData.lat as unknown as string) : 0,
    lng: parsedData.lng ? parseFloat(parsedData.lng as unknown as string) : 0,
    images: finalImage,
  };

  const updated = await prisma.bars.update({
    where: { id },
    data: dataToUpdate,
  });

  if (!updated) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to update bars."
    );
  }

  return updated;
};

/**
 * Remove bars
 */
const removebars = async ({ id, userId }: { id: string; userId: string }) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.FORBIDDEN, "Admin access required!");
  }

  const existing = await prisma.bars.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "bars not found!");
  }

  // ✅ Delete single image
  if (existing.images) {
    await deleteImageFromDigitalOcean(existing.images);
  }

  await prisma.bars.delete({ where: { id } });

  return null;
};

export const barsService = {
  createbars,
  getAllbars,
  getbarsById,
  updatebars,
  removebars,
};
