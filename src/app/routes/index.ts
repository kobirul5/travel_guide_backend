import express from "express";
import { AuthRoutes } from "../modules/Auth/auth.routes";
import { userRoutes } from "../modules/User/user.route";
import { restaurantsRoutes } from "../modules/restaurants/restaurants.routes";
import { hotelsRoutes } from "../modules/hotels/hotels.routes";
import { touristSpotsRoutes } from "../modules/touristSpots/touristSpots.routes";
import { fileUploadRoutes } from "../modules/fileUpload/fileUpload.routes";
import { ServiceRoutes } from "../modules/service/service.routes";
import path from "path";
import { reviewRoutes } from "../modules/review/review.routes";
import { sponsorRoutes } from "../modules/sponsor/sponsor.routes";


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
  },
  {
    path: "/touristSpots",
    route: touristSpotsRoutes
  },
  {
    path: "/file-uploads",
    route: fileUploadRoutes
  }, 
  {
    path: "/services",
    route: ServiceRoutes
  },
  {
    path: "/reviews",
    route: reviewRoutes
  },
  {
    path: "/sponsors",
    route: sponsorRoutes
  }
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
