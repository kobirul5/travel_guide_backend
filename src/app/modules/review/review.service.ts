import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { Prisma, ReviewReceiverType } from "@prisma/client";
import { paginationHelper } from "../../../helpars/paginationHelper";

interface IGetAllOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  search?: string;
  receiverType?: ReviewReceiverType; // filter by receiver type
  receiverId?: string; // specific receiver
}

// const create = async ({
//   userId,
//   review,
// }: {
//   userId: string;
//   review: {
//     receiverId: string;
//     receiverType: ReviewReceiverType;
//     rating: number;
//     comment: string;
//   };
// }) => {
//   const user = await prisma.user.findUnique({ where: { id: userId } });
//   if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

//   if (!review.receiverId || !review.receiverType) {
//     throw new ApiError(
//       httpStatus.BAD_REQUEST,
//       "receiverId and receiverType are required!"
//     );
//   }

//   // validate receiverType
//   const validTypes = Object.values(ReviewReceiverType);
//   if (!validTypes.includes(review.receiverType)) {
//     throw new ApiError(
//       httpStatus.BAD_REQUEST,
//       `receiverType must be one of: ${validTypes.join(", ")}`
//     );
//   }

//   let receiverExists = null;
//   switch (review.receiverType) {
//     case "RESTAURANT":
//       receiverExists = await prisma.restaurants.findUnique({
//         where: { id: review.receiverId },
//       });
//       break;
//     case "HOTEL":
//       receiverExists = await prisma.hotels.findUnique({
//         where: { id: review.receiverId },
//       });
//       break;
//     case "TOURIST_SPOT":
//       receiverExists = await prisma.touristSpot.findUnique({
//         where: { id: review.receiverId },
//       });
//       break;
//     case "SERVICE":
//       receiverExists = await prisma.service.findUnique({
//         where: { id: review.receiverId },
//       });
//       break;
//     case "SPONSOR":
//       receiverExists = await prisma.sponsor.findUnique({
//         where: { id: review.receiverId },
//       });
//       break;
//     default:
//       throw new ApiError(httpStatus.FORBIDDEN, "Invalid receiverType!");
//   }

//   if (!receiverExists) {
//     throw new ApiError(
//       httpStatus.NOT_FOUND,
//       `${review.receiverType} with this ID not found!`
//     );
//   }

//   const result = await prisma.review.create({
//     data: {
//       senderId: userId,
//       receiverId: review.receiverId,
//       rating: review.rating,
//       receiverType: review.receiverType,
//       comment: review.comment,
//       isApproved: false,
//     },
//   });

//   const agg = await prisma.review.aggregate({
//     where: {
//       receiverId: review.receiverId,
//       receiverType: review.receiverType,
//       // isApproved: true, // approved review
//     },
//     _avg: {
//       rating: true,
//     },
//   });

//   const newAverage = agg._avg.rating || 0;

//   // 3. Update averageRating in correct table
//   switch (review.receiverType) {
//     case "RESTAURANT":
//       await prisma.restaurants.update({
//         where: { id: review.receiverId },
//         data: { averageRating: newAverage },
//       });
//       break;
//     case "HOTEL":
//       await prisma.hotels.update({
//         where: { id: review.receiverId },
//         data: { averageRating: newAverage },
//       });
//       break;
//     case "TOURIST_SPOT":
//       await prisma.touristSpot.update({
//         where: { id: review.receiverId },
//         data: { averageRating: newAverage },
//       });
//       break;
//     case "SERVICE":
//       await prisma.service.update({
//         where: { id: review.receiverId },
//         data: { averageRating: newAverage },
//       });
//       break;
//   }

//   return result;
// };

const create = async ({
  userId,
  review,
}: {
  userId: string;
  review: {
    receiverId: string;
    receiverType: ReviewReceiverType;
    rating: number;
    comment: string;
  };
}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  if (!review.receiverId || !review.receiverType) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "receiverId and receiverType are required!"
    );
  }

  // validate receiverType
  const validTypes = Object.values(ReviewReceiverType);
  if (!validTypes.includes(review.receiverType)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `receiverType must be one of: ${validTypes.join(", ")}`
    );
  }

  // check if receiver exists
  let receiverExists = null;
  switch (review.receiverType) {
    case "RESTAURANT":
      receiverExists = await prisma.restaurants.findUnique({
        where: { id: review.receiverId },
      });
      break;
    case "HOTEL":
      receiverExists = await prisma.hotels.findUnique({
        where: { id: review.receiverId },
      });
      break;
    case "TOURIST_SPOT":
      receiverExists = await prisma.touristSpot.findUnique({
        where: { id: review.receiverId },
      });
      break;
    case "SERVICE":
      receiverExists = await prisma.service.findUnique({
        where: { id: review.receiverId },
      });
      break;
    case "SPONSOR":
      receiverExists = await prisma.sponsor.findUnique({
        where: { id: review.receiverId },
      });
      break;
  }

  if (!receiverExists) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      `${review.receiverType} with this ID not found!`
    );
  }

  // create review
  const result = await prisma.review.create({
    data: {
      senderId: userId,
      receiverId: review.receiverId,
      receiverType: review.receiverType,
      rating: review.rating,
      comment: review.comment,
      isApproved: false,
    },
  });

  // calculate new average rating
  const agg = await prisma.review.aggregate({
    where: {
      receiverId: review.receiverId,
      receiverType: review.receiverType,
      // isApproved: true, // only approved reviews
    },
    _avg: {
      rating: true,
    },
  });

  const newAverage = agg._avg.rating ? Number(agg._avg.rating.toFixed(2)) : 0;

  // update receiver's averageRating
  switch (review.receiverType) {
    case "RESTAURANT":
      await prisma.restaurants.update({
        where: { id: review.receiverId },
        data: { averageRating: newAverage },
      });
      break;
    case "HOTEL":
      await prisma.hotels.update({
        where: { id: review.receiverId },
        data: { averageRating: newAverage },
      });
      break;
    case "TOURIST_SPOT":
      await prisma.touristSpot.update({
        where: { id: review.receiverId },
        data: { averageRating: newAverage },
      });
      break;
    case "SERVICE":
      await prisma.service.update({
        where: { id: review.receiverId },
        data: { averageRating: newAverage },
      });
      break;
    case "SPONSOR":
      await prisma.sponsor.update({
        where: { id: review.receiverId },
        data: { averageRating: newAverage },
      });
      break;
  }

  return result;
};

const getAllReviews = async (userId: string, options: IGetAllOptions = {}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const filter: Prisma.ReviewWhereInput = {
    ...(options.receiverType && { receiverType: options.receiverType }),
    ...(options.receiverId && { receiverId: options.receiverId }),
  };

  const reviews = await prisma.review.findMany({
    where: filter,
    skip,
    take: limit,
    orderBy: { [sortBy || "createdAt"]: sortOrder || "desc" },
    include: {
      sender: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
    },
  });

  if (!reviews || reviews.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Reviews not found!");
  }

  const reviewsWithReceiver = await Promise.all(
    reviews.map(async (r) => {
      let receiver = null;
      switch (r.receiverType) {
        case "RESTAURANT":
          receiver = await prisma.restaurants.findUnique({
            where: { id: r.receiverId },
            select: {
              id: true,
              name: true,
              productImage: true,
            },
          });
          break;
        case "HOTEL":
          receiver = await prisma.hotels.findUnique({
            where: { id: r.receiverId },
            select: {
              id: true,
              name: true,
              hotelImage: true,
            },
          });
          break;
        case "TOURIST_SPOT":
          receiver = await prisma.touristSpot.findUnique({
            where: { id: r.receiverId },
            select: {
              id: true,
              name: true,
              images: true,
            },
          });
          break;
        case "SERVICE":
          receiver = await prisma.service.findUnique({
            where: { id: r.receiverId },
            select: {
              id: true,
              serviceName: true,
              images: true,
            },
          });
          break;
      }
      return { ...r, receiver };
    })
  );

  // total count
  const total = await prisma.review.count({ where: filter });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: reviewsWithReceiver,
  };
};

const getSingleReview = async (userId: string, reviewId: string) => {
  // 1 user check
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  // 2 review check
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: {
      sender: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      }, // sender details
    },
  });

  if (!review) {
    throw new ApiError(httpStatus.NOT_FOUND, "Review not found!");
  }

  // 3 receiver fetch by type
  let receiver = null;
  switch (review.receiverType) {
    case "RESTAURANT":
      receiver = await prisma.restaurants.findUnique({
        where: { id: review.receiverId },
        select: {
          id: true,
          name: true,
          productImage: true,
          averageRating: true
        }
      });
      break;
    case "HOTEL":
      receiver = await prisma.hotels.findUnique({
        where: { id: review.receiverId },
        select: {
          id: true,
          name: true,
          hotelImage: true,
          averageRating: true
        }
      });
      break;
    case "TOURIST_SPOT":
      receiver = await prisma.touristSpot.findUnique({
        where: { id: review.receiverId },
        select: {
          id: true,
          name: true,
          images: true,
          averageRating: true
        }
      });
      break;
    case "SERVICE":
      receiver = await prisma.service.findUnique({
        where: { id: review.receiverId },
        select: {
          id: true,
          serviceName: true,
          images: true,
          averageRating: true
        }
      });
      break;
    case "SPONSOR":
      receiver = await prisma.sponsor.findUnique({
        where: { id: review.receiverId },
        select: {
          id: true,
          sponsorName: true,
          images: true,
          averageRating: true
        }
      });
      break;
    default:
      throw new ApiError(httpStatus.BAD_REQUEST, "Invalid receiver type!");
  }

  if (!receiver) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      `${review.receiverType} with this ID not found!`
    );
  }

  // 4 return merged data
  return {
    ...review,
    receiver,
  };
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

const getReviewsForReceiverType = async (
  options: IGetAllOptions = {},
  reviewerType: string
) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  let receiverType = null;
  switch (reviewerType) {
    case "restaurant":
      receiverType = ReviewReceiverType.RESTAURANT;
      break;
    case "hotel":
      receiverType = ReviewReceiverType.HOTEL;
      break;
    case "tourist-spot":
      receiverType = ReviewReceiverType.TOURIST_SPOT;
      break;
    case "service":
      receiverType = ReviewReceiverType.SERVICE;
      break;
    case "sponsor":
      receiverType = ReviewReceiverType.SPONSOR;
      break;
    default:
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Invalid receiver type! type must be one of: 'restaurant', 'hotel', 'tourist-spot', 'service'"
      );
  }

  const filter: Prisma.ReviewWhereInput = {
    receiverType: receiverType,
  };

  const allowedSortFields = [
    "id",
    "senderId",
    "receiverId",
    "receiverType",
    "rating",
    "comment",
    "isApproved",
    "createdAt",
    "updatedAt",
  ];

  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";

  const reviews = await prisma.review.findMany({
    where: filter,
    skip,
    take: limit,
    orderBy: { [sortField]: sortOrder || "desc" },
    include: {
      sender: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
    },
  });

  const total = await prisma.review.count({ where: filter });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: reviews,
  };
};
const getReviewsTopiceId = async (
  options: IGetAllOptions = {},
  reviewerId: string
) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);


;

  const allowedSortFields = [
    "id",
    "senderId",
    "receiverId",
    "receiverType",
    "rating",
    "comment",
    "isApproved",
    "createdAt",
    "updatedAt",
  ];

  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";

  const reviews = await prisma.review.findMany({
    where: { receiverId: reviewerId },
    skip,
    take: limit,
    orderBy: { [sortField]: sortOrder || "desc" },
    include: {
      sender: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
    },
  });

  const total = await prisma.review.count({ where: { receiverId: reviewerId } });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: reviews,
  };
};

export const reviewService = {
  create,
  getAllReviews,
  getSingleReview,
  approveReview,
  remove,
  getReviewsForReceiverType,
  getReviewsTopiceId
};
