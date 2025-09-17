export interface IUser {
  fullName: string;
  email: string;
  phoneNumber: string;
  country: string;
  password: string;
  profileImage?: string;
  lat: number;
  lng: number;
}