import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { fileUploader } from "../../../helpars/fileUploader";
import {
  deleteImageFromDigitalOcean,
  deleteImagesFromDigitalOcean,
} from "../../../helpars/fileDelete";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";
import { haversine } from "../../../helpars/haversine";
import {
  ICreateAdvertisementParams,
  IGetAllOptions,
  IUpdateAdvertisementParams,
} from "./advertisement.interface";

const createAdvertisement = async ({
  data,
  userId,
  imagesFiles,
}: ICreateAdvertisementParams) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");
  if (user.role !== "ADMIN")
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "Unauthorized! Only Admin can create!"
    );

  if (!imagesFiles || imagesFiles.length === 0) {
    throw new ApiError(400, "At least one image is required.");
  }

  const uploadedImages: string[] = await Promise.all(
    imagesFiles.map((file) =>
      fileUploader.uploadToDigitalOcean(file).then((res) => res.Location)
    )
  );

  const dataToSave = {
    ...data,
    lat: data.lat ? parseFloat(data.lat as unknown as string) : 0,
    lng: data.lng ? parseFloat(data.lng as unknown as string) : 0,
    images: uploadedImages,
  };

  const created = await prisma.advertisement.create({ data: dataToSave });

  if (!created) throw new ApiError(500, "Failed to create Advertisement.");

  return created;
};

const getAllAdvertisements = async (
  options: IGetAllOptions = {},
  userId: string
) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const searchFilter: Prisma.AdvertisementWhereInput = options.search
    ? {
        OR: [
          {
            advertisementName: {
              contains: options.search,
              mode: "insensitive",
            },
          },
          { companyName: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
          { websiteLink: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  const items = await prisma.advertisement.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: "desc" },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Advertisements not found!");
  }

  const itemsWithDistance = items.map((ad) => {
    const distance = haversine(
      { lat: user.lat, lng: user.lng },
      { lat: ad.lat, lng: ad.lng }
    );
    return { ...ad, distance: Number(distance.toFixed(2)) };
  });

  const total = await prisma.advertisement.count({ where: searchFilter });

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

const getAdvertisementById = async (id: string) => {
  if (!id)
    throw new ApiError(httpStatus.BAD_REQUEST, "Advertisement ID is required");

  const ad = await prisma.advertisement.findUnique({ where: { id } });
  if (!ad) throw new ApiError(httpStatus.NOT_FOUND, "Advertisement not found!");

  return ad;
};

const updateAdvertisement = async ({
  id,
  parsedData,
  imagesFiles,
}: IUpdateAdvertisementParams) => {
  const existing = await prisma.advertisement.findUnique({ where: { id } });
  if (!existing) throw new ApiError(httpStatus.NOT_FOUND, "Advertisement not found!");

  // Start with existing images
  let finalImages: string[] = existing.images ?? [];

  // Remove deleted images
  if (Array.isArray(parsedData.deleteImages) && parsedData.deleteImages.length > 0) {
    finalImages = finalImages.filter(img => !parsedData.deleteImages!.includes(img));

    // Optionally delete from DigitalOcean
    // await deleteImagesFromDigitalOcean(parsedData.deleteImages);
  }

  // Remove deleteImages from parsedData so Prisma doesn't receive it
  if ("deleteImages" in parsedData) delete parsedData.deleteImages;

  // Upload new images
  if (imagesFiles && imagesFiles.length > 0) {
    const uploadedImages = await Promise.all(
      imagesFiles.map(file =>
        fileUploader.uploadToDigitalOcean(file).then(res => res.Location)
      )
    );
    finalImages = [...finalImages, ...uploadedImages]; // ✅ merge correctly
  }

  const dataToUpdate = {
    ...parsedData,
    lat: parsedData.lat ? parseFloat(String(parsedData.lat)) : existing.lat,
    lng: parsedData.lng ? parseFloat(String(parsedData.lng)) : existing.lng,
    images: {
      set: finalImages, // ✅ Prisma-safe
    },
  };

  const updated = await prisma.advertisement.update({
    where: { id },
    data: dataToUpdate,
  });

  if (!updated)
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Failed to update Advertisement.");

  return updated;
};

const removeAdvertisement = async ({
  id,
  userId,
}: {
  id: string;
  userId: string;
}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== UserRole.ADMIN)
    throw new ApiError(httpStatus.FORBIDDEN, "Admin access required!");

  const existing = await prisma.advertisement.findUnique({ where: { id } });
  if (!existing)
    throw new ApiError(httpStatus.NOT_FOUND, "Advertisement not found!");

  // delete images
  const imagesToDelete: string[] = existing.images ?? [];
  for (const url of imagesToDelete) {
    await deleteImageFromDigitalOcean(url);
  }

  await prisma.advertisement.delete({ where: { id } });

  return null;
};

export const advertisementService = {
  createAdvertisement,
  getAllAdvertisements,
  getAdvertisementById,
  updateAdvertisement,
  removeAdvertisement,
};
