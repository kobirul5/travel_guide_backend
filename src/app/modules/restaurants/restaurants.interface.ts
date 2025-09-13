// Menu type
export interface IMenuInput {
  foodName: string;
  price: number;              
  foodPicture?: string;    
  items?: string[];           
}

// Restaurant create type
export interface IRestaurantCreateInput {
  name: string;
  address: string;
  lat: number;
  lng: number;
  whatsapp: string;
  instagram: string;
  description: string;
  productImage?: string;   
  menus: IMenuInput[];     
}
