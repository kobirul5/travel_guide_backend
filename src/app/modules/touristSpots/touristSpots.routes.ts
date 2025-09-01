import { Router } from 'express';
import { touristSpotsController } from './touristSpots.controller';
import validateRequest from '../../middlewares/validateRequest';

const router = Router();

router.post('/', validateRequest, touristSpotsController.createTouristSpots);
router.get('/', touristSpotsController.getAllTouristSpotss);
router.get('/:id', touristSpotsController.getTouristSpotsById);
router.put('/:id', validateRequest, touristSpotsController.updateTouristSpots);
router.delete('/:id', touristSpotsController.deleteTouristSpots);

export const touristSpotsRoutes = router;