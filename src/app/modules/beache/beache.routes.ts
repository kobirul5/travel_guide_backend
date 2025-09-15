import { Router } from 'express';
import { beacheController } from './beache.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { beacheValidation } from './beache.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = Router();

router.post(
  '/create',
  auth(UserRole.ADMIN),
  fileUploader.uploadMultipleImage,
  validateRequest(beacheValidation.createSchema),
  beacheController.createBeache
);

router.get(
  '/all-beache',
  auth(),
  beacheController.getAllBeache
);

router.get(
  '/details/:id',
  auth(),
  beacheController.getBeacheById
);

router.patch(
  '/update/:id',
  auth(UserRole.ADMIN),
  fileUploader.uploadMultipleImage,
  validateRequest(beacheValidation.updateSchema),
  beacheController.updateBeache
);

router.delete(
  '/delete/:id',
  auth(UserRole.ADMIN),
  beacheController.deleteBeache
);

export const beacheRoutes = router;
