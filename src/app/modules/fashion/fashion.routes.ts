import { Router } from 'express';
import { fashionController } from './fashion.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { fashionValidation } from './fashion.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = Router();

router.post(
    '/create', 
    auth(UserRole.ADMIN),
    fileUploader.uploadMultipleImage,
    validateRequest(fashionValidation.createSchema),
    fashionController.createFashion
);
router.get(
    '/all-fashion', 
    auth(),
    fashionController.getAllFashions
);
router.get(
    '/details/:id', 
    auth(),
    fashionController.getFashionById
);
router.patch(
    '/update/:id', 
    auth(UserRole.ADMIN),
    fileUploader.uploadMultipleImage,
    validateRequest(fashionValidation.updateSchema), 
    fashionController.updateFashion
);
router.delete(
    '/delete/:id', 
    auth(UserRole.ADMIN),
    fashionController.deleteFashion
);

export const fashionRoutes = router;