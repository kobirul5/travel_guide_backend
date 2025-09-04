import express from "express";
import validateRequest from "../../middlewares/validateRequest";
import { UserValidation } from "./user.validation";
import { userController } from "./user.controller";
import auth from "../../middlewares/auth";
import { fileUploader } from "../../../helpars/fileUploader";
import { UserRole } from "@prisma/client";

const router = express.Router();

// *!register user
router.post(
  "/register",
  validateRequest(UserValidation.CreateUserValidationSchema),
  userController.createUser
);

router.get(
  "/get-me",
  auth(),
  userController.getMyProfile
);

router.patch(
  "/update-profile",
  auth(),
  validateRequest(UserValidation.updateUserSchema),
  fileUploader.uploadSingle,
  userController.updateProfileController
);


router.get(
  "/all-users",
  auth(),
  userController.getAllUsers
);

router.delete(
  "/delete-user/:id",
  auth(UserRole.ADMIN),
  userController.deleteUserController
)


export const userRoutes = router;
