import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";

import { fileUploader } from "../../../helpars/fileUploader";
import { deleteImageFromDigitalOcean } from "../../../helpars/fileDelete";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";
import { haversine } from "../../../helpars/haversine";
import {
  IArticle,
  ICreateArticleParams,
  IGetAllOptions,
  UpdateArticleParams,
} from "./article.interface";

/**
 * Create Article
 */
const createArticle = async ({
  data,
  userId,
  imageUrl,
}: ICreateArticleParams) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");
  if (user.role !== "ADMIN")
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "Unauthorized! Only Admin can create!"
    );

  const dataToSave: IArticle = {
    ...data,
    lat: data.lat ? parseFloat(data.lat as unknown as string) : 0,
    lng: data.lng ? parseFloat(data.lng as unknown as string) : 0,
    image: imageUrl, // single string
  };

  const created = await prisma.article.create({ data: dataToSave });
  if (!created) {
    throw new ApiError(500, "Failed to create Article.");
  }

  return created;
};

/**
 * Get all Article (with pagination + search)
 */
const getAllArticle = async (options: IGetAllOptions = {}, userId: string) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const searchFilter: Prisma.ArticleWhereInput = options.search
    ? {
        OR: [
          { name: { contains: options.search, mode: "insensitive" } },
          { details: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  const items = await prisma.article.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: "desc" },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Article not found!");
  }

  const total = await prisma.article.count({ where: searchFilter });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: items,
  };
};

/**
 * Get Article by ID
 */
const getArticleById = async (id: string) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Article ID is required");
  }

  const item = await prisma.article.findUnique({
    where: { id },
  });

  if (!item) {
    throw new ApiError(httpStatus.NOT_FOUND, "Article not found!");
  }

  return item;
};

/**
 * Update Article
 */
const updateArticle = async ({
  id,
  parsedData,
  imageUrl,
}: UpdateArticleParams) => {
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Article not found.");
  }

  const dataToUpdate: Partial<IArticle> = {
    ...parsedData,
    lat: parsedData.lat ? parseFloat(parsedData.lat as unknown as string) : 0,
    lng: parsedData.lng ? parseFloat(parsedData.lng as unknown as string) : 0,
    image: imageUrl || existing.image,
  };

  const updated = await prisma.article.update({
    where: { id },
    data: dataToUpdate,
  });

  if (!updated) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to update Article."
    );
  }

  return updated;
};

/**
 * Remove Article
 */
const deleteArticle = async ({
  id,
  userId,
}: {
  id: string;
  userId: string;
}) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.FORBIDDEN, "Admin access required!");
  }

  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Article not found!");
  }

  // ✅ Delete single image
  if (existing.image) {
    await deleteImageFromDigitalOcean(existing.image);
  }

  await prisma.article.delete({ where: { id } });

  return null;
};

export const articleService = {
  createArticle,
  getAllArticle,
  getArticleById,
  updateArticle,
  deleteArticle,
};
