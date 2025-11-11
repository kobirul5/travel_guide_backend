import { Router } from "express";
import { sponsorController } from "./sponsor.controller";
import validateRequest from "../../middlewares/validateRequest";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";
import { sponsorValidation } from "./sponsor.validation";
import { fileUploader } from "../../../helpars/fileUploader";

const router = Router();

router.post(
  "/create",
  auth(UserRole.ADMIN),
   fileUploader.upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "images", maxCount: 10 },
  ]),
  validateRequest(sponsorValidation.createSchema),
  sponsorController.createSponsor
);

router.get("/all-sponsor", auth(), sponsorController.getAllSponsors);
router.get("/details/:id", auth(), sponsorController.getSponsorById);

router.patch(
  "/update/:id",
  auth(UserRole.ADMIN),
  fileUploader.upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "images", maxCount: 10 },
  ]),
  validateRequest(sponsorValidation.updateSchema),
  sponsorController.updateSponsor
);

router.delete(
  "/image-delete",
  auth(UserRole.ADMIN),
  sponsorController.deleteSponsorImage
);

router.delete(
  "/delete/:id",
  auth(UserRole.ADMIN),
  sponsorController.deleteSponsor
);



export const sponsorRoutes = router;
