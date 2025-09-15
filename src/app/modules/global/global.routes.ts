import { Router } from "express";
import { globalController } from "./global.controller";

const router = Router();

router.get("/", globalController.getAllGlobals);
router.post("/single", globalController.getSingle);

export const globalRoutes = router;
