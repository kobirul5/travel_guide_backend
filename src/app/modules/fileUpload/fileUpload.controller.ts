
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { fileUploadService } from './fileUpload.service';
import httpStatus from 'http-status';

const deleteTouristImage = catchAsync(async (req, res) => {
  const data = req.body;
  const result = await fileUploadService.deleteTouristImage({data});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Tourist image deleted successfully!',
    data: result,
  });
});

const uploadSingleImage = catchAsync(async (req, res) => {

  const result = await fileUploadService.uploadChatImages(req);
  sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Images uploaded successfully",
      data: result
    });
});


export const fileUploadController = {
  deleteTouristImage,
  uploadSingleImage
};