export interface ISponsorService {
  id?: string;                  
  sponsorName: string;          
  category: string;            
  address: string;              
  phone: string;              
  facilities: string[];         
  images?: string[];            
  createdAt?: Date;             
  updatedAt?: Date;             
}

export interface ICreateSponsorServiceParams {
  data: ISponsorService;
  userId: string;
  imagesFiles?: Express.Multer.File[];
}

export interface UpdateSponsorServiceParams {
  id: string;
  parsedData: Partial<ISponsorService>;
  imagesFiles?: Express.Multer.File[];
}

export interface IGetAllOptions {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}