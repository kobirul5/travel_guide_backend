import { Router } from "express";
import validateRequest from "../../middlewares/validateRequest";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";
import { fileUploader } from "../../../helpars/fileUploader";
import { articleValidation } from "./article.validation";
import { articleController } from "./article.controller";

const router = Router();

router.post(
  "/create",
  auth(UserRole.ADMIN),
  fileUploader.uploadSingle,
  articleController.createArticle
);

router.get("/all-article", auth(), articleController.getAllArticle);

router.get("/details/:id", auth(), articleController.getArticleById);

router.patch(
  "/update/:id",
  auth(UserRole.ADMIN),
  fileUploader.uploadSingle,
  // validateRequest(articleValidation.updateSchema),
  articleController.updateArticle
);

router.delete(
  "/delete/:id",
  auth(UserRole.ADMIN),
  articleController.deleteArticle
);

export const articleRoutes = router;
