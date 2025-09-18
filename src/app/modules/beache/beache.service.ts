import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import {
  ICreateBeacheParams,
  IGetAllOptions,
  IBeache,
  UpdateBeacheParams,
} from "./beache.interface";
import { fileUploader } from "../../../helpars/fileUploader";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";
import { haversine } from "../../../helpars/haversine";

/**
 * Create Beache
 */
const createBeache = async ({ data, userId, imagesFiles }: any) => {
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

  // ✅ Only take first image
  const uploaded = await fileUploader.uploadToDigitalOcean(imagesFiles[0]);

  const dataToSave: any = {
    ...data,
    averageRating: data.averageRating
      ? parseFloat(data.averageRating as unknown as string)
      : 0,
    lat: data.lat ? parseFloat(data.lat as unknown as string) : 0,
    lng: data.lng ? parseFloat(data.lng as unknown as string) : 0,
    images: uploaded.Location, // single string
  };

  const created = await prisma.beache.create({ data: dataToSave });
  if (!created) {
    throw new ApiError(500, "Failed to create Beache.");
  }

  return created;
};

/**
 * Get all Beache (with pagination + search)
 */
const getAllBeache = async (options: IGetAllOptions = {}, userId: string) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const searchFilter: Prisma.BeacheWhereInput = options.search
    ? {
        OR: [
          { beacheName: { contains: options.search, mode: "insensitive" } },
          { category: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
          { phone: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  const items = await prisma.beache.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: "desc" },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Beaches not found!");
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

  const total = await prisma.beache.count({ where: searchFilter });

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
 * Get Beache by ID
 */
const getBeacheById = async (id: string) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Beache ID is required");
  }

  const item = await prisma.beache.findUnique({
    where: { id },
  });

  if (!item) {
    throw new ApiError(httpStatus.NOT_FOUND, "Beache not found!");
  }

  return item;
};

/**
 * Update Beache
 */
const updateBeache = async ({ id, parsedData, imagesFiles }: any) => {
  const existing = await prisma.beache.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Beache not found.");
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
    averageRating: parsedData.averageRating
      ? parseFloat(parsedData.averageRating as unknown as string)
      : existing.averageRating,
    lat: parsedData.lat ? parseFloat(parsedData.lat as unknown as string) : 0,
    lng: parsedData.lng ? parseFloat(parsedData.lng as unknown as string) : 0,
    images: finalImage,
  };

  const updated = await prisma.beache.update({
    where: { id },
    data: dataToUpdate,
  });

  if (!updated) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to update Beache."
    );
  }

  return updated;
};

/**
 * Remove Beache
 */
const removeBeache = async ({ id, userId }: { id: string; userId: string }) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.FORBIDDEN, "Admin access required!");
  }

  const existing = await prisma.beache.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Beache not found!");
  }

  // ✅ Delete single image
  if (existing.images) {
    await deleteImageFromDigitalOcean(existing.images);
  }

  await prisma.beache.delete({ where: { id } });

  return null;
};

export const beacheService = {
  createBeache,
  getAllBeache,
  getBeacheById,
  updateBeache,
  removeBeache,
};
