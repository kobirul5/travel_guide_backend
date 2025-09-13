export interface IBeache {
  id?: string;
  beacheName: string;
  category: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  facilities: string[];
  images?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateBeacheParams {
  data: IBeache;
  userId: string;
  imagesFiles?: Express.Multer.File[];
}

export interface UpdateBeacheParams {
  id: string;
  parsedData: Partial<IBeache>;
  imagesFiles?: Express.Multer.File[];
}

export interface IGetAllOptions {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
