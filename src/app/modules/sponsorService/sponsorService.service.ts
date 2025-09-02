import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { ICreateSponsorServiceParams, ISponsorService, UpdateSponsorServiceParams } from "./sponsorService.interface ";
import { fileUploader } from "../../../helpars/fileUploader";
import { deleteImageFromDigitalOcean, deleteImagesFromDigitalOcean } from "../../../helpars/fileDelete";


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

const getAll = async () => {
  return await prisma.sponsorService.findMany();
};

const getById = async (id: string) => {
  const item = await prisma.sponsorService.findUnique({ where: { id } });
  if (!item) throw new Error('SponsorService not found!');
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


const remove = async (id: string) => {
  return await prisma.sponsorService.delete({ where: { id } });
};

export const sponsorServiceService = {
  createSponsorService,
  getAll,
  getById,
  updateSponsorService,
  remove,
};