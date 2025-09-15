import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { userService } from "./user.services";
import { Request, Response } from "express";
import ApiError from "../../../errors/ApiErrors";

const createUser = catchAsync(async (req: Request, res: Response) => {

  if (!req.body.email || !req.body.password) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Email and password are required.");
  }

  const result = await userService.createUserIntoDb(req.body);

if(!result) {
  throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create user");
}


  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User created successfully!",
    data: result,
  });
});


const getMyProfile = catchAsync(async (req: Request, res: Response) => {
  const userToken = req.headers.authorization;

  const result = await userService.getMyProfile(userToken as string);
  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "User profile retrieved successfully",
    data: result,
  });
});


// * Update user profile
const updateProfileController = catchAsync(async (req: Request, res: Response) => {

  const userId = req.user.id;
  const updateData = JSON.parse(req.body.data);
  const file = req.file;

  if(updateData.email) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Email cannot be updated");
  }
  if(updateData.password) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Password cannot be updated");
  }
  if(updateData.role) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Role cannot be updated");
  }

  const user = await userService.updateUserProfile(userId, updateData, file);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User profile updated successfully",
    data: user,
  });
});


const updateProfilePicture = catchAsync(async (req: Request, res: Response) => {

  const userId = req.user.id;
  const file = req.file;


  const user = await userService.updateProfilePicture(userId, file);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User profile updated successfully",
    data: user,
  });
});


// all user controller
const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  
  const  userId = req.user.id;
  const options = req.query;

  const result = await userService.getAllUsers({userId, options});
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Users retrieved successfully",
    data: result,
  });
})


// delete user
const deleteUserController = catchAsync(async (req: Request, res: Response) => {

  const userId = req.user.id;
  const deleteId = req.params.id;
  const result = await userService.deleteUser({userId, deleteId});
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User deleted successfully",
    data: result,
  });
})



export const userController = {
  createUser,
  getMyProfile,
  updateProfileController,
  getAllUsers,
  deleteUserController,
updateProfilePicture
};
