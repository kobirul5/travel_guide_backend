import { Router } from 'express';
import { fileUploadController } from './fileUpload.controller';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { fileUploader } from '../../../helpars/fileUploader';

const router = Router();

router.delete(
    '/delete-tourist-image',
    auth(UserRole.ADMIN),
    fileUploadController.deleteTouristImage
);

router.post(
    '/files',
    auth(),
    fileUploader.uploadMultipleImage,
    fileUploadController.uploadSingleImage
)


export const fileUploadRoutes = router;