export interface Iservice {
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

export interface ICreateserviceParams {
  data: Iservice;
  userId: string;
  imagesFiles?: Express.Multer.File[];
}

export interface UpdateserviceParams {
  id: string;
  parsedData: Partial<Iservice>;
  imagesFiles?: Express.Multer.File[];
}

export interface IGetAllOptions {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}