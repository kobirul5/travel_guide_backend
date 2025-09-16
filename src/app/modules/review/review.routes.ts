import { Router } from 'express';
import { reviewController } from './review.controller';
import validateRequest from '../../middlewares/validateRequest';
import { reviewValidation } from './review.validation';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';

const router = Router();

router.post(
    '/create',
    auth(),
    validateRequest(reviewValidation.createSchema),
    reviewController.createReview
);
router.get(
    '/all-reviews',
    auth(),
    reviewController.getAllReviews
);

router.get(
    '/:reviewerType',
    auth(),
    reviewController.getRestaurantsReviews
)
router.get(
    '/rewiew/:reviewerId',
    auth(),
    reviewController.getRestaurantsReviewsTopicId
)

router.get(
    '/single/:id',
    auth(),
    reviewController.getReviewById
);
router.patch(
    '/approve-review/:id',
    auth(UserRole.ADMIN),
    reviewController.approveReview
);
router.delete(
    '/delete/:id',
    auth(),
    reviewController.deleteReview
);

export const reviewRoutes = router;