import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { ICreateSponsorServiceParams, IGetAllOptions, ISponsorService, UpdateSponsorServiceParams } from "./sponsorService.interface ";
import { fileUploader } from "../../../helpars/fileUploader";
import { deleteImageFromDigitalOcean, deleteImagesFromDigitalOcean } from "../../../helpars/fileDelete";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";


const createSponsorService = async ({
  data,
  userId,
  imagesFiles,
}: ICreateSponsorServiceParams) => {
  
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
  const dataToSave: ISponsorService = {
    ...data,
    images: uploadedImages as string[],
  };

  // Save to database
  const createdService = await prisma.sponsorService.create({
    data: dataToSave,
  });

  if (!createdService) {
    throw new ApiError(500, "Failed to create Sponsor Service.");
  }

  return createdService;
};

const getAllSponsorServices = async (options: IGetAllOptions = {}) => {
  const { skip, limit, sortBy, sortOrder, page } = paginationHelper.calculatePagination(options);

  // Search filter
  const searchFilter: Prisma.SponsorServiceWhereInput = options.search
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
  const items = await prisma.sponsorService.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: "desc" },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor services not found!");
  }

  // Total count for pagination
  const total = await prisma.sponsorService.count({ where: searchFilter });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: items,
  };
};

const getSponsorServiceById = async (id: string) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "SponsorService ID is required");
  }

  const item = await prisma.sponsorService.findUnique({
    where: { id },
  });

  if (!item) {
    throw new ApiError(httpStatus.NOT_FOUND, "SponsorService not found!");
  }

  return item;
};



const updateSponsorService = async ({
  id,
  parsedData,
  imagesFiles,
}: UpdateSponsorServiceParams) => {
  // Find existing record
  const existingService = await prisma.sponsorService.findUnique({
    where: { id },
  });


  if (!existingService) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor Service not found.");
  }

  // Upload new images (if any) and merge with old images
  let finalImages: string[] =  [];
  if (imagesFiles && imagesFiles.length > 0) {
    const uploadedImages = await Promise.all(
      imagesFiles.map((file) =>
        fileUploader.uploadToDigitalOcean(file).then((res) => res.Location),
        deleteImagesFromDigitalOcean(existingService.images)
      )
    );
    finalImages = [...finalImages, ...uploadedImages];
  }

  // Prepare data to update
  const dataToUpdate: Partial<ISponsorService> = {
    ...parsedData,
    images: finalImages,
  };

  // Update record
  const updatedService = await prisma.sponsorService.update({
    where: { id },
    data: dataToUpdate,
  });

  if (!updatedService) {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Failed to update Sponsor Service.");
  }

  return updatedService;
};


const removeSponsorService = async ({ id, userId }: { id: string; userId: string }) => {
  // 1️ Check if admin
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.FORBIDDEN, "Admin access required!");
  }

  
  const existingService = await prisma.sponsorService.findUnique({ where: { id } });
  if (!existingService) {
    throw new ApiError(httpStatus.NOT_FOUND, "SponsorService not found!");
  }

  
  const imagesToDelete: string[] = existingService.images ?? [];

  
  
  for (const url of imagesToDelete) {
    await deleteImageFromDigitalOcean(url);
  }

  //  Delete the SponsorService record
  await prisma.sponsorService.delete({
    where: { id },
  });

  return null;
};
export const sponsorServiceService = {
  createSponsorService,
  getAllSponsorServices,
  getSponsorServiceById,
  updateSponsorService,
  removeSponsorService,
};