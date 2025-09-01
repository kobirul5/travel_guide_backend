import ApiError from "../../../errors/ApiErrors";
import { fileUploader } from "../../../helpars/fileUploader";
import prisma from "../../../shared/prisma";
import { ITouristSpot } from "./touristSpots.interface";

interface CreateTouristSpotParams {
  parsedData: any;           
  imagesFiles: Express.Multer.File[]; 
  videoFile?: Express.Multer.File;    
}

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
const getAll = async () => {
  return await prisma.touristSpot.findMany();
};

const getById = async (id:string) => {
  const item = await prisma.touristSpot.findUnique({ where: { id } });
  if (!item) throw new Error('touristSpot not found!');
  return item;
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
  getAll,
  getById,
  update,
  remove,
};