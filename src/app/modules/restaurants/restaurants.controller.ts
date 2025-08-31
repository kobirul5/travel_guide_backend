
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { restaurantsService } from './restaurants.service';
import httpStatus from 'http-status';

// New Create Function for Restaurants
const createRestaurants = catchAsync(async (req, res) => {
  const result = await restaurantsService.create(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Restaurants created successfully!',
    data: result,
  });
});

// New Update Function for Restaurants
const updateRestaurant = catchAsync(async (req, res) => {
  const user  = req.user;

  const result = await restaurantsService.updateRestaurantService(req.params.id, req.body, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Restaurants updated successfully!',
    data: result,
  });
});

const getAllRestaurantss = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const result = await restaurantsService.getAll(userId, req.query);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Restaurantss fetched successfully!',
    data: result,
  });
});

const getRestaurantsById = catchAsync(async (req, res) => {
  const userid = req.user.id;
  const result = await restaurantsService.getById(req.params.id, userid);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Restaurants fetched successfully!',
    data: result,
  });
});



const deleteRestaurants = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;
  console.log(userId, id);
  const result = await restaurantsService.remove({ id , userId });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Restaurants deleted successfully!',
    data: result,
  });
});

export const restaurantsController = {
  createRestaurants,
  getAllRestaurantss,
  getRestaurantsById,
  updateRestaurant,
  deleteRestaurants,
};