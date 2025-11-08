import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import { advertisementService } from './advertisement.service';

const createAdvertisement = catchAsync(async (req, res) => {
  const data = req.body;
  const userId = req.user.id;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await advertisementService.createAdvertisement({ data, userId, imagesFiles });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Advertisement created successfully!',
    data: result,
  });
});

const getAllAdvertisements = catchAsync(async (req, res) => {
  const options = req.query;
  const userId = req.user?.id;

  const result = await advertisementService.getAllAdvertisements(options, userId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Advertisements fetched successfully!',
    data: result,
  });
});

const getAdvertisementById = catchAsync(async (req, res) => {
  const result = await advertisementService.getAdvertisementById(req.params.id);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Advertisement fetched successfully!',
    data: result,
  });
});

const updateAdvertisement = catchAsync(async (req, res) => {
  const id = req.params.id;
  const parsedData = req.body;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await advertisementService.updateAdvertisement({ id, parsedData, imagesFiles });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Advertisement updated successfully!',
    data: result,
  });
});

const deleteAdvertisement = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;

  await advertisementService.removeAdvertisement({ id, userId });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Advertisement deleted successfully!',
    data: null,
  });
});

export const advertisementController = {
  createAdvertisement,
  getAllAdvertisements,
  getAdvertisementById,
  updateAdvertisement,
  deleteAdvertisement,
};
