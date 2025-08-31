import { Router } from 'express';
import { hotelsController } from './hotels.controller';
import validateRequest from '../../middlewares/validateRequest';
import { hotelsValidation } from './hotels.validation';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';

const router = Router();

router.post(
    '/create',
    auth(UserRole.ADMIN),
    validateRequest(hotelsValidation.createSchema),
    hotelsController.createHotels
);
router.put('/:id', validateRequest, hotelsController.updateHotels);

router.get('/', hotelsController.getAllHotelss);
router.get('/:id', hotelsController.getHotelsById);
router.delete('/:id', hotelsController.deleteHotels);

export const hotelsRoutes = router;