;
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { hotelsService } from './hotels.service';
import httpStatus from 'http-status';

const createHotels = catchAsync(async (req, res) => {
  const data = req.body;
  const userId = req.user.id;
  const result = await hotelsService.createHotelService({data, userId});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Hotels created successfully!',
    data: result,
  });
});

const getAllHotelsAndPosadas = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const options = req.query;
  const result = await hotelsService.getAllHotelsAndPosadas(userId, options);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Hotelss fetched successfully!',
    data: result,
  });
});
const getAllPosadas = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const options = req.query;
  const result = await hotelsService.getAllPosadas(userId, options);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Hotelss fetched successfully!',
    data: result,
  });
});
const getAllHotels = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const options = req.query;
  const result = await hotelsService.getAllHotels(userId, options);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Hotelss fetched successfully!',
    data: result,
  });
});

const getHotelsById = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const hotelId = req.params.id;
  const result = await hotelsService.getById({hotelId, userId});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Hotels fetched successfully!',
    data: result,
  });
});

const updateHotels = catchAsync(async (req, res) => {
  const data = req.body;
  const user = req.user;
  const hotelId = req.params.id;
  const result = await hotelsService.updateHotelService({hotelId, data, user});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Hotels updated successfully!',
    data: result,
  });
});

const deleteHotels = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const hotelId = req.params.id;
  const result = await hotelsService.deleteHotelService({hotelId, userId});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Hotels deleted successfully!',
    data: result,
  });
});

export const hotelsController = {
  createHotels,
  getAllHotelsAndPosadas,
  getHotelsById,
  updateHotels,
  deleteHotels,
  getAllPosadas,
  getAllHotels
};