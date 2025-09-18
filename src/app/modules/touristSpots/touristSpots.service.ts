import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import { fileUploader } from "../../../helpars/fileUploader";
import prisma from "../../../shared/prisma";
import { CreateTouristSpotParams, IGetAllOptions, ITouristSpot, UpdateTouristSpotParams } from "./touristSpots.interface";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";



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
    lat: parsedData.lat ? parseFloat(parsedData.lat as unknown as string) : 0,
    lng: parsedData.lng ? parseFloat(parsedData.lng as unknown as string) : 0,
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
          {  address : { contains: options.search, mode: "insensitive" } },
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

// Update a tourist spot
const updateTouristSpot = async ({
  id,
  parsedData,
  imagesFiles,
  videoFile,
}: any) => {
 
  const existingSpot = await prisma.touristSpot.findUnique({
    where: { id },
  });

  if (!existingSpot) {
    throw new ApiError(404, "Tourist Spot not found.");
  }

  // Upload new images (if any) and merge with old images
  let finalImages = existingSpot.images ?? [];
  if (imagesFiles && imagesFiles.length > 0) {
    const uploadedImages = await Promise.all(
      imagesFiles.map((file:any) =>
        fileUploader.uploadToDigitalOcean(file).then((res) => res.Location)
      )
    );
    finalImages = [...finalImages, ...uploadedImages];
  }

  // Upload new video (if provided), else keep old
  let finalVideo = existingSpot.videoLink;
  if (videoFile) {
    const uploadedVideo = (await fileUploader.uploadToDigitalOcean(videoFile))
      .Location;
      await deleteImageFromDigitalOcean(existingSpot.videoLink);
    finalVideo = uploadedVideo;
  }

  // Prepare data to update
  const dataToUpdate = {
    ...parsedData,
    lat: parsedData.lat ? parseFloat(parsedData.lat as unknown as string) : 0,
    lng: parsedData.lng ? parseFloat(parsedData.lng as unknown as string) : 0,
    images: finalImages,
    videoLink: finalVideo,
    entryFee: parsedData.entryFee ?? existingSpot.entryFee ?? 0,
  };

  // Update record
  const updatedSpot = await prisma.touristSpot.update({
    where: { id },
    data: dataToUpdate,
  });

  if (!updatedSpot) {
    throw new ApiError(500, "Failed to update Tourist Spot.");
  }

  return updatedSpot;
};
 const deleteTouristSpot = async ({touristSpotId,userId}:{touristSpotId:string,userId:string}) => {
  // 1️ Validate admin user
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.NOT_FOUND, "Admin User not found!");
  }

  // 2️ Check tourist spot exists
  const existingSpot = await prisma.touristSpot.findUnique({
    where: { id: touristSpotId },
  });
  if (!existingSpot) {
    throw new ApiError(httpStatus.NOT_FOUND, "Tourist Spot not found!");
  }

  // 3️ Gather all media URLs to delete
  const mediaToDelete: string[] = [];

  if (existingSpot.videoLink) mediaToDelete.push(existingSpot.videoLink);
  if (existingSpot.images && existingSpot.images.length > 0) {
    mediaToDelete.push(...existingSpot.images);
  }

  // 4️ Delete each media from DigitalOcean
  for (const url of mediaToDelete) {
    await deleteImageFromDigitalOcean(url);
  }

  // 5️ Delete the tourist spot from DB
  await prisma.touristSpot.delete({ where: { id: touristSpotId } });

  // 6️ Return summary
  return null
};

export const touristSpotService = {
  createTouristSpot,
  getAllTouristSpots,
  getTouristSpotById,
  updateTouristSpot,
  deleteTouristSpot,
};