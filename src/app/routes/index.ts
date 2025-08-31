import express from "express";
import { AuthRoutes } from "../modules/Auth/auth.routes";
import { userRoutes } from "../modules/User/user.route";
import { restaurantsRoutes } from "../modules/restaurants/restaurants.routes";
import { hotelsRoutes } from "../modules/hotels/hotels.routes";


const router = express.Router();

const moduleRoutes = [
  {
    path: "/users",
    route: userRoutes,
  },
  {
    path: "/auth",
    route: AuthRoutes,
  },
  {
    path: "/restourants",
    route: restaurantsRoutes
  },
  {
    path: "/hotels",
    route: hotelsRoutes
  }
  
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
