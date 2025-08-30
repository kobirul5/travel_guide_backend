import express from "express";
import { AuthRoutes } from "../modules/Auth/auth.routes";
import { userRoutes } from "../modules/User/user.route";
import path from "path";
import { restaurantsRoutes } from "../modules/restaurants/restaurants.routes";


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
  }
  
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
