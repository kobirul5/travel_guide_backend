import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import {
  ICreateSponsorParams,
  IGetAllOptions,
  ISponsor,
  UpdateSponsorParams,
} from "./sponsor.interface";
import { fileUploader } from "../../../helpars/fileUploader";
import {
  deleteImageFromDigitalOcean,
  deleteImagesFromDigitalOcean,
} from "../../../helpars/fileDelete";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";
import { haversine } from "../../../helpars/haversine";

const createSponsor = async ({
  data,
  userId,
  imagesFiles,
}: ICreateSponsorParams) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");
  if (user.role !== "ADMIN")
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "Unauthorized! Only Admin can create!"
    );

  if (!imagesFiles || imagesFiles.length === 0) {
    throw new ApiError(400, "Data is required.");
  }

  let uploadedImages: string[] = [];
  if (imagesFiles && imagesFiles.length > 0) {
    uploadedImages = await Promise.all(
      imagesFiles.map((file) =>
        fileUploader.uploadToDigitalOcean(file).then((res) => res.Location)
      )
    );
  }

  // Combine parsed data with uploaded images
  const dataToSave = {
    ...data,
    lat: data.lat ? parseFloat(data.lat as unknown as string) : 0,
    lng: data.lng ? parseFloat(data.lng as unknown as string) : 0,
    price: data.price ? parseFloat(data.price as unknown as string) : 0,
    images: uploadedImages as string[],
  };

  // Save to database
  const created = await prisma.sponsor.create({
    data: dataToSave,
  });

  if (!created) {
    throw new ApiError(500, "Failed to create Sponsor .");
  }

  return created;
};

const getAllSponsors = async (options: IGetAllOptions = {}, userId: string) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  // Search filter
  const searchFilter: Prisma.SponsorWhereInput = options.search
    ? {
        OR: [
          { sponsorName: { contains: options.search, mode: "insensitive" } },
          { category: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
          { phone: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  // Fetch data
  const items = await prisma.sponsor.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: "desc" },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor s not found!");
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

  // Total count for pagination
  const total = await prisma.sponsor.count({ where: searchFilter });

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

const getSponsorById = async (id: string) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Sponsor ID is required");
  }

  const item = await prisma.sponsor.findUnique({
    where: { id },
  });

  if (!item) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor not found!");
  }

  return item;
};

const updateSponsor = async ({
  id,
  parsedData,
  imagesFiles,
}: UpdateSponsorParams) => {
  // Find existing record
  const existing = await prisma.sponsor.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor  not found.");
  }

  // Upload new images (if any) and merge with old images
  let finalImages: string[] = [];
  if (imagesFiles && imagesFiles.length > 0) {
    const uploadedImages = await Promise.all(
      imagesFiles.map(
        (file) =>
          fileUploader.uploadToDigitalOcean(file).then((res) => res.Location),
        deleteImagesFromDigitalOcean(existing.images)
      )
    );
    finalImages = [...finalImages, ...uploadedImages];
  }

  // Prepare data to update
  const dataToUpdate = {
    ...parsedData,
    lat: parsedData.lat ? parseFloat(parsedData.lat as unknown as string) : 0,
    lng: parsedData.lng ? parseFloat(parsedData.lng as unknown as string) : 0,
    price: parsedData.price ? parseFloat(parsedData.price as unknown as string) : 0,
    images: finalImages,
  };

  // Update record
  const updated = await prisma.sponsor.update({
    where: { id },
    data: dataToUpdate,
  });

  if (!updated) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to update Sponsor ."
    );
  }

  return updated;
};

const removeSponsor = async ({
  id,
  userId,
}: {
  id: string;
  userId: string;
}) => {
  // 1️ Check if admin
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.FORBIDDEN, "Admin access required!");
  }

  const existing = await prisma.sponsor.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor not found!");
  }

  const imagesToDelete: string[] = existing.images ?? [];

  for (const url of imagesToDelete) {
    await deleteImageFromDigitalOcean(url);
  }

  //  Delete the Sponsor record
  await prisma.sponsor.delete({
    where: { id },
  });

  return null;
};
export const sponsorService = {
  createSponsor,
  getAllSponsors,
  getSponsorById,
  updateSponsor,
  removeSponsor,
};
