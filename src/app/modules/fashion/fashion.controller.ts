
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import { fashionService } from './fashion.service';

const createFashion = catchAsync(async (req, res) => {

  const data = req.body
  const userId = req.user.id;
  const imagesFiles = (req.files as any)?.images || [];


  const result = await fashionService.createfashion({data, userId, imagesFiles});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'fashion created successfully!',
    data: result,
  });
});

const getAllFashions = catchAsync(async (req, res) => {
  const options = req.query;
  const userId = req.user?.id;
  const result = await fashionService.getAllfashions(options, userId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'fashions fetched successfully!',
    data: result,
  });
});

const getFashionById = catchAsync(async (req, res) => {
  const result = await fashionService.getfashionById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'fashion fetched successfully!',
    data: result,
  });
});

const updateFashion = catchAsync(async (req, res) => {

  const id = req.params.id;
  const parsedData = req.body;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await fashionService.updatefashion({ id, parsedData, imagesFiles,});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'fashion updated successfully!',
    data: result,
  });
});

const deleteFashion = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;
  console.log(id, userId);
  const result = await fashionService.removefashion({id, userId});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'fashion deleted successfully!',
    data: null,
  });
});

export const fashionController = {
  createFashion,
  getAllFashions,
  getFashionById,
  updateFashion,
  deleteFashion,
};