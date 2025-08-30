// Menu type
export interface IMenuInput {
  foodName: string;
  price: number;              
  foodPicture?: string[];    
  items?: string[];           
}

// Restaurant create type
export interface IRestaurantCreateInput {
  name: string;
  address: string;
  whatsapp: string;
  instagram: string;
  description: string;
  productImage?: string[];   
  menus: IMenuInput[];     
}
