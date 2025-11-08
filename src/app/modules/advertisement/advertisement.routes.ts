import { Router } from "express";
import { advertisementController } from "./advertisement.controller";
import validateRequest from "../../middlewares/validateRequest";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";
import { advertisementValidation } from "./advertisement.validation";
import { fileUploader } from "../../../helpars/fileUploader";

const router = Router();

// Create Advertisement
router.post(
  "/create",
  auth(UserRole.ADMIN),
  fileUploader.uploadMultipleImage,
  validateRequest(advertisementValidation.createSchema),
  advertisementController.createAdvertisement
);

// Get all Advertisements
router.get("/all", auth(), advertisementController.getAllAdvertisements);

// Get Advertisement by ID
router.get("/details/:id", auth(), advertisementController.getAdvertisementById);

// Update Advertisement
router.patch(
  "/update/:id",
  auth(UserRole.ADMIN),
  fileUploader.uploadMultipleImage,
  validateRequest(advertisementValidation.updateSchema),
  advertisementController.updateAdvertisement
);

// Delete Advertisement
router.delete(
  "/delete/:id",
  auth(UserRole.ADMIN),
  advertisementController.deleteAdvertisement
);

export const advertisementRoutes = router;
