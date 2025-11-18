import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { bannerService } from './banner.service';
import httpStatus from 'http-status';



// Upload Single Banner Image
const createBanner = catchAsync(async (req, res) => {
  const file = req.file as Express.Multer.File;
  const fileUrl = await bannerService.uploadSingle(file);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Banner image uploaded successfully!',
    data: fileUrl,
  });
});

// Delete Single Banner Image (only file)
const deleteSingleBanner = catchAsync(async (req, res) => {
  const id = req.params.id;

  await bannerService.deleteBanner(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Single banner image deleted successfully!',
    data: null,
  });
});

const getBanner = catchAsync(async (req, res) => {
  const result = await bannerService.getBanner();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Banner images fetched successfully!',
    data: result,
  });
});


export const bannerController = {
  createBanner,
  deleteSingleBanner,
  getBanner

};
