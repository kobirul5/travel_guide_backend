export interface ITouristSpot {
  name: string;
  adress: string;         
  description: string;
  facilities: string[];
  culture: string[];
  youtubeLink: string[];
  videoLink: string;
  images: string[];
  entryFee: number;       
}


export interface IGetAllOptions {
  page?: number;
  limit?: number;
  sortBy?: keyof ITouristSpot;
  sortOrder?: "asc" | "desc";
  search?: string;
}


export interface CreateTouristSpotParams {
  parsedData: any;           
  imagesFiles: Express.Multer.File[]; 
  videoFile?: Express.Multer.File;    
}
export interface UpdateTouristSpotParams {
  id: string;
  parsedData: Partial<ITouristSpot>;
  imagesFiles?: Express.Multer.File[];
  videoFile?: Express.Multer.File;
}