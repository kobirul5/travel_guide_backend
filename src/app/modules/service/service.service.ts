import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import {
  ICreateserviceParams,
  IGetAllOptions,
  Iservice,
  UpdateserviceParams,
} from "./service.interface ";
import { fileUploader } from "../../../helpars/fileUploader";
import {
  deleteImageFromDigitalOcean,
  deleteImagesFromDigitalOcean,
} from "../../../helpars/fileDelete";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";
import { haversine } from "../../../helpars/haversine";

const createservice = async ({
  data,
  userId,
  imagesFiles,
}: any) => {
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

  // category
  if (data.category !== "Healthcare" && data.category !== "Hospital" && data.category !== "Photography") {
    throw new ApiError(400, "Category is required. Category must be Healthcare, Hospital or Photography.");
  }

  let uploadedImages: string[] = [];
  if (imagesFiles && imagesFiles.length > 0) {
    uploadedImages = await Promise.all(
      imagesFiles.map((file:any) =>
        fileUploader.uploadToDigitalOcean(file).then((res) => res.Location)
      )
    );
  }

  // Combine parsed data with uploaded images
  const dataToSave= {
    ...data,
    lat: data.lat ? parseFloat(data.lat as unknown as string) : 0,
    lng: data.lng ? parseFloat(data.lng as unknown as string) : 0,
    images: uploadedImages as string[],
  };

  // Save to database
  const createdService = await prisma.service.create({
    data: dataToSave,
  });

  if (!createdService) {
    throw new ApiError(500, "Failed to create  Service.");
  }

  return createdService;
};

const getAllservices = async (options: IGetAllOptions = {}, userId: string) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  // Search filter
  const searchFilter: Prisma.ServiceWhereInput = options.search
    ? {
        OR: [
          { serviceName: { contains: options.search, mode: "insensitive" } },
          { category: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
          { phone: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  // Fetch data
  const items = await prisma.service.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: "desc" },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, " services not found!");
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
  const total = await prisma.service.count({ where: searchFilter });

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
const getServciesByCategory = async (options: IGetAllOptions = {}, userId: string, categoryType: string) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  
  // category
  if (categoryType !== "Transport" && categoryType !== "Hospital" && categoryType !== "Photography") {
    throw new ApiError(400, "Category must be Transport, Hospital or Photography.");
  }


  // Search filter
  const searchFilter: Prisma.ServiceWhereInput = options.search
    ? {
        OR: [
          { serviceName: { contains: options.search, mode: "insensitive" } },
          { category: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
          { phone: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  // Fetch data
  const items = await prisma.service.findMany({
    where: { ...searchFilter, category: categoryType },
    skip,
    take: limit,
    orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: "desc" },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, " services not found!");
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
  const total = await prisma.service.count({ where: { ...searchFilter, category: categoryType } });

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




const getserviceById = async (id: string) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "service ID is required");
  }

  const item = await prisma.service.findUnique({
    where: { id },
  });

  if (!item) {
    throw new ApiError(httpStatus.NOT_FOUND, "service not found!");
  }

  return item;
};

const updateservice = async ({
  id,
  parsedData,
  imagesFiles,
}: any) => {
  // Find existing record
  const existingService = await prisma.service.findUnique({
    where: { id },
  });

  if (!existingService) {
    throw new ApiError(httpStatus.NOT_FOUND, " Service not found.");
  }

  // Upload new images (if any) and merge with old images
  let finalImages: string[] = [];
  if (imagesFiles && imagesFiles.length > 0) {
    const uploadedImages = await Promise.all(
      imagesFiles.map(
        (file:any) =>
          fileUploader.uploadToDigitalOcean(file).then((res) => res.Location),
        deleteImagesFromDigitalOcean(existingService.images)
      )
    );
    finalImages = [...finalImages, ...uploadedImages];
  }

  // Prepare data to update
  const dataToUpdate = {
    ...parsedData,
    lat: parsedData.lat ? parseFloat(parsedData.lat as unknown as string) : 0,
    lng: parsedData.lng ? parseFloat(parsedData.lng as unknown as string) : 0,
    images: finalImages,
  };

  // Update record
  const updatedService = await prisma.service.update({
    where: { id },
    data: dataToUpdate,
  });

  if (!updatedService) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to update  Service."
    );
  }

  return updatedService;
};

const removeservice = async ({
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

  const existingService = await prisma.service.findUnique({ where: { id } });
  if (!existingService) {
    throw new ApiError(httpStatus.NOT_FOUND, "service not found!");
  }

  const imagesToDelete: string[] = existingService.images ?? [];

  for (const url of imagesToDelete) {
    await deleteImageFromDigitalOcean(url);
  }

  //  Delete the service record
  await prisma.service.delete({
    where: { id },
  });

  return null;
};

// getAllCategory

const getAllCategory = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const result = await prisma.service.findMany({
    select: { category: true },
  });

  // Extract only category values and remove duplicates
  const categories = [...new Set(result.map((item) => item.category))];

  return categories;
};

export const serviceListService = {
  createservice,
  getAllservices,
  getserviceById,
  updateservice,
  removeservice,
  getAllCategory,
  getServciesByCategory
};
