import ApiError from "../../../errors/ApiErrors";
import { fileUploader } from "../../../helpars/fileUploader";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import { articleService } from "./article.service";

const createArticle = catchAsync(async (req, res) => {
  let { data } = req.body;
  const userId = req.user.id;
  const file = req.file;

  if (!file) {
    throw new ApiError(400, "No image found");
  }

  // Parse JSON string into an object (if needed)
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch (err) {
      throw new ApiError(400, "Invalid JSON format in data field");
    }
  }

  const uploaded = await fileUploader.uploadToDigitalOcean(file);
  const imageUrl = uploaded.Location;

  const result = await articleService.createArticle({
    data,
    userId,
    imageUrl,
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Article created successfully!",
    data: result,
  });
});


const getAllArticle = catchAsync(async (req, res) => {
  const options = req.query;
  const userId = req.user?.id;
  const result = await articleService.getAllArticle(options, userId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Article fetched successfully!",
    data: result,
  });
});

const getArticleById = catchAsync(async (req, res) => {
  const result = await articleService.getArticleById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Article fetched successfully!",
    data: result,
  });
});

const updateArticle = catchAsync(async (req, res) => {
  const id = req.params.id;
  const parsedData = req.body;
  let imageUrl: string | undefined;

  if (req.file) {
    const uploaded = await fileUploader.uploadToDigitalOcean(req.file);
    imageUrl = uploaded.Location;
  }

  const result = await articleService.updateArticle({
    id,
    parsedData,
    imageUrl,
  });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Article updated successfully!",
    data: result,
  });
});

const deleteArticle = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;

  const result = await articleService.deleteArticle({ id, userId });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Article deleted successfully!",
    data: result,
  });
});

export const articleController = {
  createArticle,
  getAllArticle,
  getArticleById,
  updateArticle,
  deleteArticle,
};
