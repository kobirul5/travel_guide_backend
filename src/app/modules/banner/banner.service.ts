import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";
import prisma from "../../../shared/prisma";
import { fileUploader } from "../../../helpars/fileUploader";


// Upload single image
const uploadSingle = async (file: Express.Multer.File) => {
  if (!file) {
    throw new ApiError(httpStatus.BAD_REQUEST, "No banner file provided");
  }

  let uploadedFile;
  try {
    uploadedFile = await fileUploader.uploadToDigitalOcean(file);
  } catch (error) {
    console.error("Banner upload failed:", error);
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Banner upload failed");
  }

  if (!uploadedFile?.Location) {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Failed to get banner URL");
  }

  const imageUrl = uploadedFile.Location;

  // Check if any banner exists
  const existingBanner = await prisma.banner.findFirst();

  let result;

  if (existingBanner) {
    // UPDATE existing banner
    result = await prisma.banner.update({
      where: { id: existingBanner.id },
      data: { imageUrl },
    });

    if(existingBanner.imageUrl)
    deleteSingle(existingBanner.imageUrl);
    
  } else {
    // CREATE new banner
    result = await prisma.banner.create({
      data: { imageUrl },
    });
  }

  return result;
};


// Delete one file (no DB update)
const deleteSingle = async (file?: string) => {


  if (!file) {
    throw new ApiError(httpStatus.BAD_REQUEST, "No banner file provided");
  }

  const deleted = await deleteImageFromDigitalOcean(file);

  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Banner image delete failed!");
  }

  return null;
};
const deleteBanner = async ( id: string) => {


    const isExistBanner = await prisma.banner.findUnique({
      where: { id },
    })


    if (!isExistBanner) {
      throw new ApiError(httpStatus.NOT_FOUND, "Banner not found!");
    }
    const deleteResult = await prisma.banner.delete({
      where: { id },
    });
   

  if(isExistBanner.imageUrl) await deleteImageFromDigitalOcean(isExistBanner.imageUrl);
  return null;
};


const getBanner = async () => {
  const banner = await prisma.banner.findFirst();
  if (!banner) {
    throw new ApiError(httpStatus.NOT_FOUND, "Banner not found!");
  }
  return banner;
};


export const bannerService = {
  uploadSingle,
  deleteSingle,
  deleteBanner,
  getBanner
};
