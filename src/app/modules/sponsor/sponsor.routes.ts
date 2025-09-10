import { Router } from 'express';
import { sponsorController } from './sponsor.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { sponsorValidation } from './sponsor.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = Router();

router.post(
    '/create', 
    auth(UserRole.ADMIN),
    fileUploader.uploadMultipleImage,
    validateRequest(sponsorValidation.createSchema),
    sponsorController.createSponsor
);
router.get(
    '/all-sponsor', 
    sponsorController.getAllSponsors
);
router.get(
    '/details/:id', 
    sponsorController.getSponsorById
);
router.patch(
    '/update/:id', 
    auth(UserRole.ADMIN),
    fileUploader.uploadMultipleImage,
    validateRequest(sponsorValidation.updateSchema), 
    sponsorController.updateSponsor
);
router.delete(
    '/delete/:id', 
    auth(UserRole.ADMIN),
    sponsorController.deleteSponsor
);

export const sponsorRoutes = router;