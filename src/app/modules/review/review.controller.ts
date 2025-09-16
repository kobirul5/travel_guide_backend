
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { reviewService } from './review.service';
import httpStatus from 'http-status';

const createReview = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const review = req.body; 
  const result = await reviewService.create({userId, review});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Review created successfully!',
    data: result,
  });
});

const getAllReviews = catchAsync(async (req, res) => {
  const options = req.query;
  const userId = req.user?.id;
  const result = await reviewService.getAllReviews(userId, options);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Reviews fetched successfully!',
    data: result,
  });
});

const getReviewById = catchAsync(async (req, res) => {
  const userId = req.user?.id;
  const reviewId = req.params.id;
  const result = await reviewService.getSingleReview(userId, reviewId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Review fetched successfully!',
    data: result,
  });
});

const approveReview = catchAsync(async (req, res) => {
  const result = await reviewService.approveReview(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Review updated successfully!',
    data: result,
  });
});

const deleteReview = catchAsync(async (req, res) => {
  const result = await reviewService.remove(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Review deleted successfully!',
    data: result,
  });
});

const getRestaurantsReviews = catchAsync(async (req, res) => {
  const options = req.query;
  const reviewerType = req.params.reviewerType

  const result = await reviewService.getReviewsForReceiverType(options, reviewerType);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Reviews fetched successfully!',
    data: result,
  });
})


const getRestaurantsReviewsTopicId = catchAsync(async (req, res) => {
  const options = req.query;
  const reviewerId = req.params.reviewerId

  const result = await reviewService.getReviewsTopiceId(options, reviewerId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Reviews fetched successfully!',
    data: result,
  });
})

export const reviewController = {
  createReview,
  getAllReviews,
  getReviewById,
  approveReview,
  deleteReview,
  getRestaurantsReviews,
  getRestaurantsReviewsTopicId
};