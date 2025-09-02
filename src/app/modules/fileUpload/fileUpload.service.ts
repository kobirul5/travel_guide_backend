import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";
import prisma from "../../../shared/prisma";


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


export const fileUploadService = {
  deleteTouristImage,

};