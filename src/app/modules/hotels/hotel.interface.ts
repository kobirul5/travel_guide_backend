import { HotelType } from "@prisma/client";

export interface IHotelCreateInput {
  name: string;
  address: string;
  lat: number;
  lng: number;
  whatsapp?: string;
  phone?: string;
  type?: HotelType;
  instagram?: string;
  description?: string;
  hotelImage?: string;
  rooms?: IHotelRoom[];
}

export interface IHotelRoom  {
    roomName: string;
    beds: number;
    washrooms: number;
    pariking?: boolean;
    gym?: boolean;
    swimmingPool?: boolean;
    wifi?: boolean;
    ac?: boolean;
    breakfast?: boolean;
    price: number;
    roomPictures?: string[];
  }
