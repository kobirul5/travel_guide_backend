export interface IArticle {
  id?: string;
  name: string;
  details: string;
  address: string;
  lat: number;
  lng: number;
  image?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateArticleParams {
  data: IArticle;
  userId: string;
 imageUrl: string;
}

export interface UpdateArticleParams {
  id: string;
  parsedData: Partial<IArticle>;
  imageUrl?: string;
}

export interface IGetAllOptions {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
