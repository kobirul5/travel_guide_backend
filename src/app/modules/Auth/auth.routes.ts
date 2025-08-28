import express from "express";
import validateRequest from "../../middlewares/validateRequest";
import { AuthController } from "./auth.controller";
import { UserValidation } from "../User/user.validation";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";
import { authValidation } from "./auth.validation";

const router = express.Router();

// user login route
router.post(
  "/login",
  AuthController.loginUser
);

// user logout route
router.post("/logout", AuthController.logoutUser);



router.put(
  "/change-password",
  auth(),
  validateRequest(authValidation.changePasswordValidationSchema),
  AuthController.changePassword
);


router.post(
  '/forgot-password',
  AuthController.forgotPassword
);
router.post(
  '/resend-otp',
  AuthController.resendOtp
);
router.post(
  '/verify-otp',
  AuthController.verifyForgotPasswordOtp
);

router.post(
  '/reset-password',
  AuthController.resetPassword
)

router.delete(
  '/delete-account',
  auth(),
  AuthController.deleteUserController
);

router.post(
  '/email-verification-otp',
  auth(),
  AuthController.sendVerificationEmail
)

router.post(
  '/verify-email',
  auth(),
  AuthController.verifyEmail
)

export const AuthRoutes = router;
