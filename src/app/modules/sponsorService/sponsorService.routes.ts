import { Router } from 'express';
import { sponsorServiceController } from './sponsorService.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { sponsorServiceValidation } from './sponsorService.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = Router();

router.post(
    '/create', 
    auth(UserRole.ADMIN),
    fileUploader.uploadMultipleImage,
    validateRequest(sponsorServiceValidation.createSchema),
    sponsorServiceController.createSponsorService
);
router.get(
    '/all-services', 
    sponsorServiceController.getAllSponsorServices
);
router.get(
    '/details/:id', 
    sponsorServiceController.getSponsorServiceById
);
router.patch(
    '/update/:id', 
    auth(UserRole.ADMIN),
    fileUploader.uploadMultipleImage,
    validateRequest(sponsorServiceValidation.updateSchema), 
    sponsorServiceController.updateSponsorService
);
router.delete(
    '/delete/:id', 
    auth(UserRole.ADMIN),
    sponsorServiceController.deleteSponsorService
);

export const sponsorServiceRoutes = router;