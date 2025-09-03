import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { Prisma, ReviewReceiverType } from "@prisma/client";


const create = async ({ userId, review }: { userId: string, review: { receiverId: string, receiverType: ReviewReceiverType, rating: number, comment: string } }) => {

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, 'User not found!');

  if (!review.receiverId || !review.receiverType) {
    throw new ApiError(httpStatus.BAD_REQUEST, "receiverId and receiverType are required!");
  }

    // validate receiverType
  const validTypes = Object.values(ReviewReceiverType);
  if (!validTypes.includes(review.receiverType)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `receiverType must be one of: ${validTypes.join(", ")}`
    );
  }


 let receiverExists = null;
  switch (review.receiverType) {
    case "RESTAURANT":
      receiverExists = await prisma.restaurants.findUnique({ where: { id: review.receiverId } });
      break;
    case "HOTEL":
      receiverExists = await prisma.hotels.findUnique({ where: { id: review.receiverId } });
      break;
    case "TOURIST_SPOT":
      receiverExists = await prisma.touristSpot.findUnique({ where: { id: review.receiverId } });
      break;
    case "SPONSOR_SERVICE":
      receiverExists = await prisma.sponsorService.findUnique({ where: { id: review.receiverId } });
      break;
    default:
      throw new ApiError(httpStatus.FORBIDDEN, "Invalid receiverType!");
  }

  if (!receiverExists) {
    throw new ApiError(httpStatus.NOT_FOUND, `${review.receiverType} with this ID not found!`);
  }



  return await prisma.review.create({
    data: {
      senderId: userId,
      receiverId: review.receiverId,
      rating: review.rating,
      receiverType: review.receiverType,
      comment: review.comment,
      isApproved: false,
    }
  });
};

const getAll = async () => {
  return await prisma.review.findMany();
};

const getById = async (id: string) => {
  const item = await prisma.review.findUnique({ where: { id } });
  if (!item) throw new Error('Review not found!');
  return item;
};

const approveReview = async (id: string) => {

  const review = await prisma.review.findUnique({ where: { id } });

  if (!review) {
    throw new Error("Review not found!");
  }

 
const result = await prisma.review.update({
    where: { id },
    data: {
      isApproved: !review.isApproved,
    },
  });

  return result;

};


const remove = async (id: string) => {
  return await prisma.review.delete({ where: { id } });
};

export const reviewService = {
  create,
  getAll,
  getById,
  approveReview,
  remove,
};