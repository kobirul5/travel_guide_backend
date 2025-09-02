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