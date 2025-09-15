import { Router } from 'express';
import { globalController } from './global.controller';
import validateRequest from '../../middlewares/validateRequest';

const router = Router();


router.get('/', globalController.getAllGlobals);


export const globalRoutes = router;