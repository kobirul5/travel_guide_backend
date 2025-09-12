import { Router } from 'express';
import { barsController } from './bars.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { barsValidation } from './bars.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = Router();

router.post(
  '/create',
  auth(UserRole.ADMIN),
  fileUploader.uploadMultipleImage,
  validateRequest(barsValidation.createSchema),
  barsController.createbars
);

router.get(
  '/all-bars',
  barsController.getAllbars
);

router.get(
  '/details/:id',
  barsController.getbarsById
);

router.patch(
  '/update/:id',
  auth(UserRole.ADMIN),
  fileUploader.uploadMultipleImage,
  validateRequest(barsValidation.updateSchema),
  barsController.updatebars
);

router.delete(
  '/delete/:id',
  auth(UserRole.ADMIN),
  barsController.deletebars
);

export const barsRoutes = router;
