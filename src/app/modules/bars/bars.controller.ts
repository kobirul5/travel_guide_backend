import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import { barsService } from "./bars.service";

const createbars = catchAsync(async (req, res) => {
  const data = req.body;
  const userId = req.user.id;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await barsService.createbars({ data, userId, imagesFiles });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "bars created successfully!",
    data: result,
  });
});

const getAllbars = catchAsync(async (req, res) => {
  const options = req.query;
  const result = await barsService.getAllbars(options, req.user?.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "bars fetched successfully!",
    data: result,
  });
});

const getbarsById = catchAsync(async (req, res) => {
  const result = await barsService.getbarsById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "bars fetched successfully!",
    data: result,
  });
});

const updatebars = catchAsync(async (req, res) => {
  const id = req.params.id;
  const parsedData = req.body;
  const imagesFiles = (req.files as any)?.images || [];

  const result = await barsService.updatebars({ id, parsedData, imagesFiles });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "bars updated successfully!",
    data: result,
  });
});

const deletebars = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;

  const result = await barsService.removebars({ id, userId });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "bars deleted successfully!",
    data: result,
  });
});

export const barsController = {
  createbars,
  getAllbars,
  getbarsById,
  updatebars,
  deletebars,
};
