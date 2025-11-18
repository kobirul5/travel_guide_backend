import { Router } from "express";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";

import { bannerController } from "./banner.controller";
import { fileUploader } from "../../../helpars/fileUploader";

const router = Router();



// Upload Single Banner Image
router.post(
  "/create",
  auth(),
  fileUploader.uploadSingle,
  bannerController.createBanner
);

router.get("/", auth(), bannerController.getBanner);

// Delete Single Banner Image
router.delete(
  "/delete/:id",
  auth(UserRole.ADMIN),
  bannerController.deleteSingleBanner
);

export const bannerRoutes = router;
