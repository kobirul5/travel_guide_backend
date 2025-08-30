import { Router } from 'express';
import { restaurantsController } from './restaurants.controller';
import validateRequest from '../../middlewares/validateRequest';
import { restaurantsValidation } from './restaurants.validation';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';


const router = Router();

router.post(
    '/create',
    auth(UserRole.ADMIN),
    validateRequest(restaurantsValidation.createSchema),
    restaurantsController.createRestaurants
);
router.patch(
    '/update/:id',
    auth(UserRole.ADMIN),
    validateRequest(restaurantsValidation.updateSchema),
    restaurantsController.updateRestaurant
);
router.get('/',auth(), restaurantsController.getAllRestaurantss);

router.get('/:id', auth(), restaurantsController.getRestaurantsById);
router.put('/:id', validateRequest, restaurantsController.updateRestaurant);
router.delete('/:id', restaurantsController.deleteRestaurants);

export const restaurantsRoutes = router;