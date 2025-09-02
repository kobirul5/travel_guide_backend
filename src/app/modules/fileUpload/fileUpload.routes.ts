import { Router } from 'express';
import { fileUploadController } from './fileUpload.controller';
import validateRequest from '../../middlewares/validateRequest';
import auth from '../../middlewares/auth';

const router = Router();

router.delete(
    '/delete-tourist-image',
    auth(),
    fileUploadController.deleteTouristImage);


export const fileUploadRoutes = router;