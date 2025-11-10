export interface ISponsor {
  id?: string;                  
  sponsorName: string;          
  category: string;            
  address: string; 
  lat:string;
  lng:string;
  price: string;             
  phone: string;              
  facilities: string[];         
  images?: string[];            
  createdAt?: Date;             
  updatedAt?: Date;             
}

export interface ICreateSponsorParams {
  data: ISponsor;
  userId: string;
  imagesFiles?: Express.Multer.File[];
}

export interface UpdateSponsorParams {
  id: string;
  parsedData: Partial<ISponsor>;
  imagesFiles?: Express.Multer.File[];
}

export interface IGetAllOptions {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}