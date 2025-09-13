export interface Ibars {
  id?: string;
  barsName: string;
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

export interface ICreatebarsParams {
  data: Ibars;
  userId: string;
  imagesFiles?: Express.Multer.File[];
}

export interface UpdatebarsParams {
  id: string;
  parsedData: Partial<Ibars>;
  imagesFiles?: Express.Multer.File[];
}

export interface IGetAllOptions {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
