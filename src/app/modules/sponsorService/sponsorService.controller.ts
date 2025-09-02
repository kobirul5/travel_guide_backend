
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { sponsorServiceService } from './sponsorService.service';
import httpStatus from 'http-status';

const createSponsorService = catchAsync(async (req, res) => {

  const data = req.body
  const userId = req.user.id;
  const imagesFiles = (req.files as any)?.images || [];


  const result = await sponsorServiceService.createSponsorService({data, userId, imagesFiles});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'SponsorService created successfully!',
    data: result,
  });
});

const getAllSponsorServices = catchAsync(async (req, res) => {
  const result = await sponsorServiceService.getAllSponsorServices();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'SponsorServices fetched successfully!',
    data: result,
  });
});

const getSponsorServiceById = catchAsync(async (req, res) => {
  const result = await sponsorServiceService.getById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'SponsorService fetched successfully!',
    data: result,
  });
});

const updateSponsorService = catchAsync(async (req, res) => {

  const id = req.params.id;
  const parsedData = req.body;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await sponsorServiceService.updateSponsorService({ id, parsedData, imagesFiles,});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'SponsorService updated successfully!',
    data: result,
  });
});

const deleteSponsorService = catchAsync(async (req, res) => {
  const result = await sponsorServiceService.remove(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'SponsorService deleted successfully!',
    data: result,
  });
});

export const sponsorServiceController = {
  createSponsorService,
  getAllSponsorServices,
  getSponsorServiceById,
  updateSponsorService,
  deleteSponsorService,
};