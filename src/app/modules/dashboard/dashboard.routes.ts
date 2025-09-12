import { Router } from 'express';
import { dashboardController } from './dashboard.controller';


const router = Router();


router.get('/stats', dashboardController.getAllDashboards);

router.post(
    '/visitor',
    dashboardController.saveVisitor
);


export const dashboardRoutes = router;