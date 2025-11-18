import express from "express";
import { AuthRoutes } from "../modules/Auth/auth.routes";
import { userRoutes } from "../modules/User/user.route";
import { restaurantsRoutes } from "../modules/restaurants/restaurants.routes";
import { hotelsRoutes } from "../modules/hotels/hotels.routes";
import { touristSpotsRoutes } from "../modules/touristSpots/touristSpots.routes";
import { fileUploadRoutes } from "../modules/fileUpload/fileUpload.routes";
import { ServiceRoutes } from "../modules/service/service.routes";
import { reviewRoutes } from "../modules/review/review.routes";
import { sponsorRoutes } from "../modules/sponsor/sponsor.routes";
import { fashionRoutes } from "../modules/fashion/fashion.routes";
import { beacheRoutes } from "../modules/beache/beache.routes";
import { barsRoutes } from "../modules/bars/bars.routes";
import { dashboardRoutes } from "../modules/dashboard/dashboard.routes";
import { globalRoutes } from "../modules/global/global.routes";
import { articleRoutes } from "../modules/article/article.routes";
import { advertisementRoutes } from "../modules/advertisement/advertisement.routes";
import { bannerRoutes } from "../modules/banner/banner.routes";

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
    route: restaurantsRoutes,
  },
  {
    path: "/hotels",
    route: hotelsRoutes,
  },
  {
    path: "/touristSpots",
    route: touristSpotsRoutes,
  },
  {
    path: "/file-uploads",
    route: fileUploadRoutes,
  },
  {
    path: "/services",
    route: ServiceRoutes,
  },
  {
    path: "/reviews",
    route: reviewRoutes,
  },
  {
    path: "/sponsors",
    route: sponsorRoutes,
  },
  {
    path: "/advertisements",
    route: advertisementRoutes,
  },
  {
    path: "/fashions",
    route: fashionRoutes,
  },
  {
    path: "/beaches",
    route: beacheRoutes,
  },
  {
    path: "/bars",
    route: barsRoutes,
  },
  {
    path: "/dashboard",
    route: dashboardRoutes,
  },
  {
    path: "/global",
    route: globalRoutes,
  },
  {
    path: "/article",
    route: articleRoutes,
  },
  {
    path: "/advertisements",
    route: advertisementRoutes,
  },
  {
    path: "/banner",
    route: bannerRoutes,
  }
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
