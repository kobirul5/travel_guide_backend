import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { serviceListService } from "./service.service";
import httpStatus from "http-status";

const createService = catchAsync(async (req, res) => {
  const data = req.body;
  const userId = req.user.id;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await serviceListService.createservice({
    data,
    userId,
    imagesFiles,
  });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "service created successfully!",
    data: result,
  });
});

const getAllServices = catchAsync(async (req, res) => {
  const options = req.query;
  const userId = req.user?.id;
  const result = await serviceListService.getAllservices(
    options as any,
    userId
  );
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "services fetched successfully!",
    data: result,
  });
});
const getServciesByCategory = catchAsync(async (req, res) => {
  const options = req.query;
  const userId = req.user?.id;
  const categoryType = req.params.type;
  const result = await serviceListService.getServciesByCategory(
    options as any,
    userId,
    categoryType
  );
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "services fetched successfully!",
    data: result,
  });
});

const getServiceById = catchAsync(async (req, res) => {
  const result = await serviceListService.getserviceById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "service fetched successfully!",
    data: result,
  });
});

const updateService = catchAsync(async (req, res) => {
  const id = req.params.id;
  const parsedData = req.body;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await serviceListService.updateservice({
    id,
    parsedData,
    imagesFiles,
  });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "service updated successfully!",
    data: result,
  });
});

const deleteService = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;
  console.log(id, userId);
  const result = await serviceListService.removeservice({ id, userId });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "service deleted successfully!",
    data: null,
  });
});

const getAllCategory = catchAsync(async (req, res) => {
  // const options = req.query;
  const userId = req.user?.id;
  const result = await serviceListService.getAllCategory(userId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Category fetched successfully!",
    data: result,
  });
});

export const serviceController = {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  deleteService,
  getAllCategory,
  getServciesByCategory
};
