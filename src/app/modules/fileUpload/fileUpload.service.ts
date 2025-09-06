import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";
import prisma from "../../../shared/prisma";
import { fileUploader } from "../../../helpars/fileUploader";


const deleteTouristImage = async ({ data }: any) => {

  const { id, imageUrl } = data;

  const deleted = await deleteImageFromDigitalOcean(imageUrl);

  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "TouristSpot Image delete failed!");
  }

  const isExistsTourist = await prisma.touristSpot.findUnique({ where: { id } });

  if (!isExistsTourist) {
    throw new ApiError(httpStatus.NOT_FOUND, "TouristSpot not found!");
  }

const newTouristImage = isExistsTourist?.images?.filter(
  (url: string) => url !== imageUrl
) ?? []; 



  const updated = await prisma.touristSpot.update({
    where: { id },
    data: { images: newTouristImage },
  });

  if (!updated) {
    throw new ApiError(httpStatus.NOT_FOUND, "TouristSpot delete failed!");
  }


  return updated
};


const uploadTouristImage = async (file: Express.Multer.File, touristId: string) => {
  if (!file) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Image file is required!");
  }

  
  
  const isExistsTourist = await prisma.touristSpot.findUnique({ where: { id: touristId } });
  if (!isExistsTourist) {
    throw new ApiError(httpStatus.NOT_FOUND, "TouristSpot not found!");
  }

  
  let uploadedFile;
  try {
    uploadedFile = await fileUploader.uploadToDigitalOcean(file);
    
  } catch (error) {
    console.error("File upload failed:", error);
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "File upload failed!");
  }

  if (!uploadedFile?.Location) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Invalid upload response!");
  }

  
  const updatedImages = [...(isExistsTourist.images ?? []), uploadedFile.Location];

  await prisma.touristSpot.update({
    where: { id: touristId },
    data: { images: updatedImages },
  });

  // Return only uploaded file URL
  return uploadedFile.Location;
};



// Upload chat images
const uploadChatImages = async (req:any) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };

  if (!files || !files.images || files.images.length === 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, "No images provided");
  }

  const uploadPromises = files.images.map(file => fileUploader.uploadToDigitalOcean(file));
  const uploadedImages = await Promise.all(uploadPromises);

  const imageUrls = uploadedImages.map(img => img.Location);
    if (imageUrls.length === 0) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Failed to upload images");
    }

  return imageUrls
};


export const fileUploadService = {
  deleteTouristImage,
  uploadChatImages,

};