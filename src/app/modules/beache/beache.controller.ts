import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import { beacheService } from "./beache.service";

const createBeache = catchAsync(async (req, res) => {
  const data = req.body;
  const userId = req.user.id;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await beacheService.createBeache({
    data,
    userId,
    imagesFiles,
  });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Beache created successfully!",
    data: result,
  });
});

const getAllBeache = catchAsync(async (req, res) => {
  const options = req.query;
  const userId = req.user?.id;
  const result = await beacheService.getAllBeache(options, userId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Beache fetched successfully!",
    data: result,
  });
});

const getBeacheById = catchAsync(async (req, res) => {
  const result = await beacheService.getBeacheById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Beache fetched successfully!",
    data: result,
  });
});

const updateBeache = catchAsync(async (req, res) => {
  const id = req.params.id;
  const parsedData = req.body;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await beacheService.updateBeache({
    id,
    parsedData,
    imagesFiles,
  });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Beache updated successfully!",
    data: result,
  });
});

const deleteBeache = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;

  const result = await beacheService.removeBeache({ id, userId });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Beache deleted successfully!",
    data: result,
  });
});

export const beacheController = {
  createBeache,
  getAllBeache,
  getBeacheById,
  updateBeache,
  deleteBeache,
};
