import { Router } from 'express';
import { hotelsController } from './hotels.controller';
import validateRequest from '../../middlewares/validateRequest';

const router = Router();

router.post('/', validateRequest, hotelsController.createHotels);
router.get('/', hotelsController.getAllHotelss);
router.get('/:id', hotelsController.getHotelsById);
router.put('/:id', validateRequest, hotelsController.updateHotels);
router.delete('/:id', hotelsController.deleteHotels);

export const hotelsRoutes = router;