import * as bcrypt from "bcrypt";
import httpStatus from "http-status";
import config from "../../../config";
import ApiError from "../../../errors/ApiErrors";
import { fileUploader } from "../../../helpars/fileUploader";
import prisma from "../../../shared/prisma";
import { jwtHelpers } from "../../../helpars/jwtHelpers";
import { IUser } from "./user.interface";
import { Secret } from "jsonwebtoken";
import { IGetAllOptions } from "../touristSpots/touristSpots.interface";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";


const createUserIntoDb = async (userData: IUser) => {
  const {fullName, email, password, phoneNumber, country, lat, lng} = userData;

  if (!userData.email || !userData.password  ) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Missing required fields");
  }

  // check if user already exists
  const isUserExist = await prisma.user.findUnique({
    where: {
      email: userData.email,
    },
  });

  if (isUserExist) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User already exists");
  }
  // hash password
  const hashedPassword = await bcrypt.hash(userData.password, Number(config.bcrypt_salt_rounds));



  // create user
  const newUser = await prisma.user.create({
    data: {
      fullName,
      email,
      password: hashedPassword,
      phoneNumber,
      country,
      lat,
      lng,
    },
  });



   const accessToken = jwtHelpers.generateToken(
      {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
      },
      config.jwt.jwt_secret as Secret,
      config.jwt.expires_in as string
    );


  if (!newUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User creation failed. Please check the input data.");
  }

  return {newUser, token: accessToken};


}

// get user profile
const getMyProfile = async (userToken: string) => {
  const decodedToken = jwtHelpers.verifyToken(
    userToken,
    config.jwt.jwt_secret!
  );

  const userProfile = await prisma.user.findUnique({
    where: {
      id: decodedToken.id,
    }
  });

  return userProfile;
};

const updateUserProfile = async (userId: string, updateData: Partial<IUser>, file?: Express.Multer.File) => {
  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user) {
    throw new ApiError(404, "User not found");
  }



  // If file exists, upload and set profileImage url
  if (file) {
    const uploadedImageUrl = await fileUploader.uploadToDigitalOcean(file);
    updateData.profileImage = uploadedImageUrl.Location;
  }

  // Update user profile with only provided fields
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      ...updateData,
      updatedAt: new Date(),
    },
    
  });

  return updatedUser;
};

// update user profile picture
const updateProfilePicture = async (userId: string, file?: Express.Multer.File) => {
  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user) {
    throw new ApiError(404, "User not found");
  }


let  uploadedImageUrl

  // If file exists, upload and set profileImage url
  if (file) {
    const uploadedUrl = await fileUploader.uploadToDigitalOcean(file);
    uploadedImageUrl = uploadedUrl.Location;
  }

  const findUser = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!findUser) {
    throw new ApiError(404, "User not found");
  }

  // Update user profile with only provided fields
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      profileImage: uploadedImageUrl,
      updatedAt: new Date(),
    },
    
  });

  if (!updatedUser) {
    throw new ApiError(404, "Profile picture not updated");
  }


  await deleteImageFromDigitalOcean(findUser.profileImage!);


  return updatedUser;
};




const getAllUsers = async ({ userId, options} : { userId: string; options: IGetAllOptions }) => {
  // Check if the requesting user exists
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  // Pagination and sorting
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  // Search filter
  const searchFilter: Prisma.UserWhereInput = options.search
    ? {
        OR: [
          { fullName: { contains: options.search, mode: "insensitive" } },
          { email: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  // Fetch users
  const users = await prisma.user.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: {
      [sortBy || "createdAt"]: sortOrder || "desc",
    },
  });

  if (!users || users.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Users not found!");
  }

  // Count for pagination
  const total = await prisma.user.count({ where: searchFilter });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: users,
  };
};

const deleteUser = async ({userId, deleteId}: { userId: string; deleteId: string }) => {
  // Check if the user exists
  const user = await prisma.user.findUnique({ where: { id: userId, role: UserRole.ADMIN } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "Unthorized!");

  if (userId === deleteId) {
    throw new ApiError(httpStatus.BAD_REQUEST, "You cannot delete yourself!");
  }
 
  const deleteUser = await prisma.user.findUnique({ where: { id: deleteId } });
  if (!deleteUser) throw new ApiError(httpStatus.NOT_FOUND, `User not found! `);

   if (deleteUser.role === UserRole.ADMIN) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Admin cannot be deleted!");
  }


  // Delete the user from the database
  await prisma.user.delete({ where: { id: deleteId } });    

  return null;
};


export const userService = {
  createUserIntoDb,
  getMyProfile,
  updateUserProfile,
  getAllUsers,
  deleteUser,
  updateProfilePicture
};
