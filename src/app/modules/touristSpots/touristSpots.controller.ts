
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import { touristSpotService } from './touristSpots.service';
import sendResponse from '../../../shared/sendResponse';

const createTouristSpots = catchAsync(async (req, res) => {

  const parsedData = JSON.parse(req.body.data);
  const imagesFiles = (req.files as any)?.images || [];
  const videoFile = (req.files as any)?.video?.[0];

  const result = await touristSpotService.createTouristSpot({parsedData, imagesFiles, videoFile});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'TouristSpots created successfully!',
    data: result,
  });
});

const getAllTouristSpotss = catchAsync(async (req, res) => {
  const options = req.query;
  const userId = req.user?.id;
  const result = await touristSpotService.getAllTouristSpots(options, userId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'TouristSpotss fetched successfully!',
    data: result,
  });
});

const getTouristSpotsById = catchAsync(async (req, res) => {

  const touristSpotId = req.params.id;
  const userId = req.user?.id;

  const result = await touristSpotService.getTouristSpotById({touristSpotId, userId});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'TouristSpot fetched successfully!',
    data: result,
  });
});

const updateTouristSpots = catchAsync(async (req, res) => {

  const id = req.params.id;
  const parsedData = JSON.parse(req.body.data);
  const imagesFiles = (req.files as any)?.images || [];
  const videoFile = (req.files as any)?.video?.[0];

  const result = await touristSpotService.updateTouristSpot({id, parsedData, imagesFiles, videoFile});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'TouristSpots updated successfully!',
    data: result,
  });
});

const deleteTouristSpots = catchAsync(async (req, res) => {

  const userId = req.user?.id;
  const touristSpotId = req.params.id;

  const result = await touristSpotService.deleteTouristSpot({touristSpotId,userId} );
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'TouristSpots deleted successfully!',
    data: result,
  });
});

export const touristSpotsController = {
  createTouristSpots,
  getAllTouristSpotss,
  getTouristSpotsById,
  updateTouristSpots,
  deleteTouristSpots,
};