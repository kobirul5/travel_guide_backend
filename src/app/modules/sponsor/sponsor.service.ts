import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import {
  ICreateSponsorParams,
  IGetAllOptions,
  ISponsor,
  UpdateSponsorParams,
} from "./sponsor.interface";
import { fileUploader } from "../../../helpars/fileUploader";
import {
  deleteImageFromDigitalOcean,
  deleteImagesFromDigitalOcean,
} from "../../../helpars/fileDelete";
import { paginationHelper } from "../../../helpars/paginationHelper";
import { Prisma, UserRole } from "@prisma/client";
import { haversine } from "../../../helpars/haversine";

const createSponsor = async ({
  data,
  userId,
  logoFile,
  imagesFiles,
}: {
  data: any;
  userId: string;
  logoFile?: Express.Multer.File | null;
  imagesFiles?: Express.Multer.File[];
}) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");
  if (user.role !== "ADMIN")
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "Unauthorized! Only Admin can create!"
    );

  if (!logoFile) {
    throw new ApiError(400, "Logo file is required.");
  }

  // Upload logo
  const logoUpload = await fileUploader
    .uploadToDigitalOcean(logoFile)
    .then((res) => res.Location);

  // Upload images (if any)
  let uploadedImages: string[] = [];
  if (imagesFiles && imagesFiles.length > 0) {
    uploadedImages = await Promise.all(
      imagesFiles.map((file) =>
        fileUploader.uploadToDigitalOcean(file).then((res) => res.Location)
      )
    );
  }

  // Prepare data for DB
  const dataToSave = {
    ...data,
    logo: logoUpload,
    lat: data.lat ? parseFloat(data.lat) : 0,
    lng: data.lng ? parseFloat(data.lng) : 0,
    price: data.price ? parseFloat(data.price) : 0,
    images: uploadedImages,
  };


  const created = await prisma.sponsor.create({ data: dataToSave });

  if (!created) {
    throw new ApiError(500, "Failed to create Sponsor.");
  }

  return created;
};

const getAllSponsors = async (options: IGetAllOptions = {}, userId: string) => {
  const { skip, limit, sortBy, sortOrder, page } =
    paginationHelper.calculatePagination(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  // Search filter
  const searchFilter: Prisma.SponsorWhereInput = options.search
    ? {
        OR: [
          { sponsorName: { contains: options.search, mode: "insensitive" } },
          { category: { contains: options.search, mode: "insensitive" } },
          { address: { contains: options.search, mode: "insensitive" } },
          { phone: { contains: options.search, mode: "insensitive" } },
        ],
      }
    : {};

  // Fetch data
  const items = await prisma.sponsor.findMany({
    where: searchFilter,
    skip,
    take: limit,
    orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: "desc" },
  });

  if (!items || items.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor s not found!");
  }

  //  Add distance
  const itemsWithDistance = items.map((rest) => {
    const distance = haversine(
      { lat: user.lat, lng: user.lng }, // user location
      { lat: rest.lat, lng: rest.lng } // restaurant location
    );

    return {
      ...rest,
      distance: Number(distance.toFixed(2)), // 2 decimal এ round
    };
  });

  // Total count for pagination
  const total = await prisma.sponsor.count({ where: searchFilter });

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: itemsWithDistance,
  };
};

const getSponsorById = async (id: string) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Sponsor ID is required");
  }

  const item = await prisma.sponsor.findUnique({
    where: { id },
  });

  if (!item) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor not found!");
  }

  return item;
};

const updateSponsor = async ({
  id,
  parsedData,
  logoFile,
  imagesFiles,
}: {
  id: string;
  parsedData: any;
  logoFile?: Express.Multer.File | null;
  imagesFiles?: Express.Multer.File[];
}) => {
  // Find existing sponsor
  const existing = await prisma.sponsor.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor not found.");
  }

  // Start with existing values
  let updatedLogo = existing.logo;
  let finalImages = existing.images || [];


  console.log(parsedData);



  // Upload new logo (if provided)
  if (logoFile) {
    const uploadedLogo = await fileUploader
      .uploadToDigitalOcean(logoFile)
      .then((res) => res.Location);

    updatedLogo = uploadedLogo;
  }

  // Upload new images (if provided)
  if (imagesFiles && imagesFiles.length > 0) {
    const uploadedImages = await Promise.all(
      imagesFiles.map((file) =>
        fileUploader.uploadToDigitalOcean(file).then((res) => res.Location)
      )
    );

    // Merge new images with existing ones (keep old ones)
    finalImages = [...existing.images, ...uploadedImages];
  }

    // 3️⃣ Delete selected images (if provided)
  if (parsedData.deleteImages && parsedData.deleteImages.length > 0) {
    finalImages = finalImages.filter(
      (img) => !parsedData.deleteImages.includes(img)
    );

    // Optional: delete from DigitalOcean
    // deleteImagesFromDigitalOcean(parsedData.deleteImages);
  }

  
      // Remove deleteImages if exists
  if ("deleteImages" in parsedData) {
    delete parsedData.deleteImages;
  }


  // Prepare data to update
  const dataToUpdate = {
    ...parsedData,
    logo: updatedLogo,
    lat: parsedData.lat ? parseFloat(parsedData.lat) : existing.lat,
    lng: parsedData.lng ? parseFloat(parsedData.lng) : existing.lng,
    price: parsedData.price ? parseFloat(parsedData.price) : existing.price,
    images: {
    set: finalImages, // ✅ Prisma-safe array update
  },
  };

  // Update record
  const updated = await prisma.sponsor.update({
    where: { id },
    data: dataToUpdate,
  });

  if (!updated) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to update Sponsor."
    );
  }

  return updated;
};

const removeSponsor = async ({
  id,
  userId,
}: {
  id: string;
  userId: string;
}) => {
  // 1️ Check if admin
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.role !== UserRole.ADMIN) {
    throw new ApiError(httpStatus.FORBIDDEN, "Admin access required!");
  }

  const existing = await prisma.sponsor.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sponsor not found!");
  }

  const imagesToDelete: string[] = existing.images ?? [];

  for (const url of imagesToDelete) {
    await deleteImageFromDigitalOcean(url);
  }

  //  Delete the Sponsor record
  await prisma.sponsor.delete({
    where: { id },
  });

  return null;
};

interface DeleteSponsorImage {
  data: {
    images: string;
    sponsorId: string;
  };
  userId: string;
}

const deleteSponsorImage = async ({ data, userId }: DeleteSponsorImage) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found!");

  const sponsor = await prisma.sponsor.findUnique({
    where: { id: data.sponsorId },
  });
  if (!sponsor) throw new ApiError(httpStatus.NOT_FOUND, "Sponsor not found!");

  await deleteImageFromDigitalOcean(data.images);

  const updated = await prisma.sponsor.update({
    where: { id: data.sponsorId },
    data: {
      images: sponsor.images.filter((image) => image !== data.images),
    },
  });

  if (!updated) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to update Sponsor."
    );
  }

  return updated;
};
export const sponsorService = {
  createSponsor,
  getAllSponsors,
  getSponsorById,
  updateSponsor,
  removeSponsor,
  deleteSponsorImage,
};
