
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import { sponsorService } from './sponsor.service';

const createSponsor = catchAsync(async (req, res) => {
  const data = req.body;
  const userId = req.user.id;

  const logoFile = (req.files as any)?.logo?.[0] || null;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await sponsorService.createSponsor({
    data,
    userId,
    logoFile,
    imagesFiles,
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Sponsor created successfully!",
    data: result,
  });
});


const getAllSponsors = catchAsync(async (req, res) => {
  const options = req.query;
  const userId = req.user?.id;
  const result = await sponsorService.getAllSponsors(options, userId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Sponsors fetched successfully!',
    data: result,
  });
});

const getSponsorById = catchAsync(async (req, res) => {
  const result = await sponsorService.getSponsorById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Sponsor fetched successfully!',
    data: result,
  });
});

const updateSponsor = catchAsync(async (req, res) => {
  const id = req.params.id;
  const parsedData = req.body;

  const logoFile = (req.files as any)?.logo?.[0] || null;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await sponsorService.updateSponsor({
    id,
    parsedData,
    logoFile,
    imagesFiles,
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Sponsor updated successfully!",
    data: result,
  });
});

const deleteSponsor = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;
  console.log(id, userId);
  const result = await sponsorService.removeSponsor({id, userId});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Sponsor deleted successfully!',
    data: null,
  });
});

const deleteSponsorImage = catchAsync(async (req, res) => {
  const data = req.body;
  const userId = req.user.id;
  const result = await sponsorService.deleteSponsorImage({data, userId});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Sponsor image deleted successfully!',
    data: result,
  });
});

export const sponsorController = {
  createSponsor,
  getAllSponsors,
  getSponsorById,
  updateSponsor,
  deleteSponsor,
  deleteSponsorImage
};