import { Router } from 'express';
import { restaurantsController } from './restaurants.controller';
import validateRequest from '../../middlewares/validateRequest';
import { restaurantsValidation } from './restaurants.validation';

const router = Router();

router.post(
    '/create',
    validateRequest(restaurantsValidation.createSchema),
    restaurantsController.createRestaurants
);
router.get('/', restaurantsController.getAllRestaurantss);
router.get('/:id', restaurantsController.getRestaurantsById);
router.put('/:id', validateRequest, restaurantsController.updateRestaurants);
router.delete('/:id', restaurantsController.deleteRestaurants);

export const restaurantsRoutes = router;