import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import { fileUploader } from "../../../helpars/fileUploader";
import prisma from "../../../shared/prisma";
import { CreateTouristSpotParams, IGetAllOptions, ITouristSpot } from "./touristSpots.interface";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma } from "@prisma/client";



 const createTouristSpot = async ({
  parsedData,
  imagesFiles,
  videoFile,
}: CreateTouristSpotParams) => {

  // Upload all images to DigitalOcean and extract URLs

  const uploadedImages = await Promise.all(
    imagesFiles.map((file) =>
      fileUploader.uploadToDigitalOcean(file).then((res) => res.Location)
    )
  );

  if (uploadedImages.length === 0) {
    throw new ApiError(400, "Image Upload faild is required.");
  }
  // Upload video to DigitalOcean (if exists) and extract URL

  const uploadedVideo = videoFile
    ? (await fileUploader.uploadToDigitalOcean(videoFile)).Location
    : null;

    if (!uploadedVideo) {
      throw new ApiError(400, "Video Upload faild.");
    }

  // Combine parsed data with uploaded file URLs

  const dataToSave: ITouristSpot = {
    ...parsedData,
    images: uploadedImages, 
    videoLink: uploadedVideo, 
    entryFee: parsedData.entryFee ?? 0,  
  };


  // Save to database using Prisma

  const createdSpot = await prisma.touristSpot.create({
    data: dataToSave,
  });

  if (!createdSpot) {
    throw new ApiError(500, "Failed to create Tourist Spot.");
  }

  return createdSpot;
};


export const getAllTouristSpots = async (options: IGetAllOptions = {}, userId: string) => {

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");


  const { skip, limit, sortBy = "createdAt", sortOrder = "desc", page = 1 } =
    paginationHelper.calculatePagination(options);

  const searchFilter: Prisma.TouristSpotWhereInput = options.search
    ? {
        OR: [
          { name: { contains: options.search, mode: "insensitive" } },
          { adress: { contains: options.search, mode: "insensitive" } },
          { description: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  const items = await prisma.touristSpot.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: {
      [sortBy]: sortOrder,
    },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Tourist spots not found!");
  }

  const total = await prisma.touristSpot.count({ where: searchFilter });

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

const getTouristSpotById = async ({
  touristSpotId,
  userId,
}: {
  touristSpotId: string;
  userId: string;
}) => {
  // 1️⃣ Validate user exists
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  // 2️⃣ Fetch the tourist spot
  const spot = await prisma.touristSpot.findUnique({
    where: { id: touristSpotId },
  });
  if (!spot) throw new ApiError(httpStatus.NOT_FOUND, "TouristSpot not found!");

  return spot;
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
  createTouristSpot,
  getAllTouristSpots,
  getTouristSpotById,
  update,
  remove,
};