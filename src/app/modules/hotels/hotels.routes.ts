import { Router } from 'express';
import { hotelsController } from './hotels.controller';
import validateRequest from '../../middlewares/validateRequest';
import { hotelsValidation } from './hotels.validation';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';

const router = Router();

router.get('/',
    auth(), 
    hotelsController.getAllHotelsAndPosadas
);
router.get('/posadas',
    auth(), 
    hotelsController.getAllPosadas
);
router.get('/all-hotels',
    auth(), 
    hotelsController.getAllHotels
);

router.post(
    '/create',
    auth(UserRole.ADMIN),
    validateRequest(hotelsValidation.createSchema),
    hotelsController.createHotels
);
router.patch(
    '/update/:id', 
    auth(UserRole.ADMIN),
    validateRequest(hotelsValidation.updateSchema), 
    hotelsController.updateHotels
);

router.delete(
    '/delete/:id',
    auth(UserRole.ADMIN), 
    hotelsController.deleteHotels
);

router.get(
    '/single/:id',
    auth(),
    hotelsController.getHotelsById
);

export const hotelsRoutes = router;