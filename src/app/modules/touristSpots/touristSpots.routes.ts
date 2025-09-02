import { Router } from 'express';
import { touristSpotsController } from './touristSpots.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { touristSpotsValidation } from './touristSpots.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = Router();

router.post(
    '/create',
    auth(UserRole.ADMIN),
    fileUploader.upload.fields([
    { name: "images", maxCount: 10 },
    { name: "video", maxCount: 1 },
  ]),
    // validateRequest(touristSpotsValidation.createSchema),
    touristSpotsController.createTouristSpots
);
router.get(
    '/all-spots',
    auth(),
    touristSpotsController.getAllTouristSpotss
);
router.get(
    '/tourist-spot/:id',
    auth(),
    touristSpotsController.getTouristSpotsById
);

router.patch(
    '/update/:id',
    auth(UserRole.ADMIN),
    // validateRequest,
     fileUploader.upload.fields([
    { name: "images", maxCount: 10 },
    { name: "video", maxCount: 1 },
  ]),
    touristSpotsController.updateTouristSpots
);
router.delete(
    '/delete/:id',
    auth(UserRole.ADMIN),
    touristSpotsController.deleteTouristSpots
);

export const touristSpotsRoutes = router;