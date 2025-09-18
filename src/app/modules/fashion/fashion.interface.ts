export interface Ifashion {
  id?: string;                  
  fashionName: string;          
  category: string;
  avarageRating: number;            
  address: string;  
  lat: number;
  lng: number;            
  phone: string;              
  facilities: string[];         
  images?: string;            
  createdAt?: Date;             
  updatedAt?: Date;             
}

export interface ICreatefashionParams {
  data: Ifashion;
  userId: string;
  imagesFiles?: Express.Multer.File[];
}

export interface UpdatefashionParams {
  id: string;
  parsedData: Partial<Ifashion>;
  imagesFiles?: Express.Multer.File[];
}

export interface IGetAllOptions {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}