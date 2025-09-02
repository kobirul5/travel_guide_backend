import { Router } from 'express';
import { sponsorServiceController } from './sponsorService.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { sponsorServiceValidation } from './sponsorService.validation';

const router = Router();

router.post(
    '/create', 
    auth(UserRole.ADMIN),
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
    validateRequest, 
    sponsorServiceController.updateSponsorService
);
router.delete(
    '/delete/:id', 
    sponsorServiceController.deleteSponsorService
);

export const sponsorServiceRoutes = router;