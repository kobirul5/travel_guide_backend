import { Router } from 'express';
import {serviceController } from './service.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { ServiceValidation } from './service.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = Router();

router.post(
    '/create', 
    auth(UserRole.ADMIN),
    fileUploader.uploadMultipleImage,
    validateRequest(ServiceValidation.createSchema),
    serviceController.createService
);
router.get(
    '/all-services', 
    serviceController.getAllServices
);
router.get(
    '/details/:id', 
    serviceController.getServiceById
);
router.patch(
    '/update/:id', 
    auth(UserRole.ADMIN),
    fileUploader.uploadMultipleImage,
    validateRequest(ServiceValidation.updateSchema), 
    serviceController.updateService
);
router.delete(
    '/delete/:id', 
    auth(UserRole.ADMIN),
    serviceController.deleteService
);

export const ServiceRoutes = router;