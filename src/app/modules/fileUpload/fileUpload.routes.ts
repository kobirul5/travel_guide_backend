import { Router } from 'express';
import { fileUploadController } from './fileUpload.controller';
import validateRequest from '../../middlewares/validateRequest';

const router = Router();

router.post('/', validateRequest, fileUploadController.createFileUpload);
router.get('/', fileUploadController.getAllFileUploads);
router.get('/:id', fileUploadController.getFileUploadById);
router.put('/:id', validateRequest, fileUploadController.updateFileUpload);
router.delete('/:id', fileUploadController.deleteFileUpload);

export const fileUploadRoutes = router;