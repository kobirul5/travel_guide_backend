import { Router } from 'express';
import { fileUploadController } from './fileUpload.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';

const router = Router();

router.delete(
    '/delete-tourist-image',
    auth(UserRole.ADMIN),
    fileUploadController.deleteTouristImage);


export const fileUploadRoutes = router;