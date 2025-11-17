export interface IAdvertisement {
  id?: string;
  advertisementName: string; // was sponsorName
  companyName?: string;
  address: string;
  websiteLink: string;
  lat: number; // was string
  lng: number; // was string
  images?: string[];
  averageRating?: number;
  deleteImages?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateAdvertisementParams {
  data: IAdvertisement;
  userId: string;
  imagesFiles?: Express.Multer.File[];
}

export interface IUpdateAdvertisementParams {
  id: string;
  parsedData: Partial<IAdvertisement>;
  imagesFiles?: Express.Multer.File[];
}

export interface IGetAllOptions {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
