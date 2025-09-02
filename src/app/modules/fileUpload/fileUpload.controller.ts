
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { fileUploadService } from './fileUpload.service';
import httpStatus from 'http-status';

const createFileUpload = catchAsync(async (req, res) => {
  // const result = await fileUploadService.create(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'FileUpload created successfully!',
    // data: result,
  });
});

const getAllFileUploads = catchAsync(async (req, res) => {
  const result = await fileUploadService.getAll();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'FileUploads fetched successfully!',
    data: result,
  });
});

const getFileUploadById = catchAsync(async (req, res) => {
  // const result = await fileUploadService.getById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'FileUpload fetched successfully!',
    // data: result,
  });
});

const updateFileUpload = catchAsync(async (req, res) => {
  // const result = await fileUploadService.update(req.params.id, req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'FileUpload updated successfully!',
    // data: result,
  });
});

const deleteFileUpload = catchAsync(async (req, res) => {
  // const result = await fileUploadService.remove(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'FileUpload deleted successfully!',
    // data: result,
  });
});

export const fileUploadController = {
  createFileUpload,
  getAllFileUploads,
  getFileUploadById,
  updateFileUpload,
  deleteFileUpload,
};