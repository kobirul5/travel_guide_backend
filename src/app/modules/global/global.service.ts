import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";

const globalSearch = async (keyword: string) => {

  if (!keyword) {
    throw new Error("Keyword is required");
  }

  const searchFilter = keyword
    ? { contains: keyword, mode: "insensitive" as const }
    : undefined;

  const [restaurants, hotels, touristSpots, sponsors, services, fashions, beaches, bars] =
    await Promise.all([
      prisma.restaurants.findMany({
        where: {
          OR: [
            { name: searchFilter },
            { address: searchFilter },
            { description: searchFilter },
          ],
        },
      }),
      prisma.hotels.findMany({
        where: {
          OR: [
            { name: searchFilter },
            { address: searchFilter },
            { description: searchFilter },
          ],
        },
      }),
      prisma.touristSpot.findMany({
        where: {
          OR: [
            { name: searchFilter },
            { address: searchFilter },
            { description: searchFilter },
            { culture: { has: keyword } },
          ],
        },
      }),
      prisma.sponsor.findMany({
        where: {
          OR: [
            { sponsorName: searchFilter },
            { category: searchFilter },
            { address: searchFilter },
          ],
        },
      }),
      prisma.service.findMany({
        where: {
          OR: [
            { serviceName: searchFilter },
            { category: searchFilter },
            { address: searchFilter },
          ],
        },
      }),
      prisma.fashion.findMany({
        where: {
          OR: [
            { fashionName: searchFilter },
            { category: searchFilter },
            { address: searchFilter },
          ],
        },
      }),
      prisma.beache.findMany({
        where: {
          OR: [
            { beacheName: searchFilter },
            { category: searchFilter },
            { address: searchFilter },
          ],
        },
      }),
      prisma.bars.findMany({
        where: {
          OR: [
            { barName: searchFilter },
            { category: searchFilter },
            { address: searchFilter },
          ],
        },
      }),
    ]);

  
  const merged = [
    ...restaurants.map(r => ({ ...r, type: "restaurant" })),
    ...hotels.map(h => ({ ...h, type: "hotel" })),
    ...touristSpots.map(t => ({ ...t, type: "touristSpot" })),
    ...sponsors.map(s => ({ ...s, type: "sponsor" })),
    ...services.map(s => ({ ...s, type: "service" })),
    ...fashions.map(f => ({ ...f, type: "fashion" })),
    ...beaches.map(b => ({ ...b, type: "beache" })),
    ...bars.map(b => ({ ...b, type: "bar" })),
  ];

  return merged;
};

// const getSingleItem = async ({id, type}: {id: string, type: string}) => {

//   if (!id || !type) {
//     // throw ApiError(httpStatus.BAD_REQUEST, "id and type are required" );
//   }

//   let item;

//   switch (type) {
//     case "restaurant":
//       item = await prisma.restaurants.findUnique({ where: { id } });
//       break;
//     case "hotel":
//       item = await prisma.hotels.findUnique({ where: { id } });
//       break;
//     case "touristSpot":
//       item = await prisma.touristSpot.findUnique({ where: { id } });
//       break;
//     case "sponsor":
//       item = await prisma.sponsor.findUnique({ where: { id } });
//       break;
//     case "service":
//       item = await prisma.service.findUnique({ where: { id } });
//       break;
//     case "fashion":
//       item = await prisma.fashion.findUnique({ where: { id } });
//       break;
//     case "beache":
//       item = await prisma.beache.findUnique({ where: { id } });
//       break;
//     case "bar":
//       item = await prisma.bars.findUnique({ where: { id } });
//       break;
//     default:
//       return res.status(400).json({ success: false, message: "Invalid type" });
//   }

//   if (!item) {
//     return res.status(404).json({ success: false, message: "Item not found" });
//   }

//   return res.json({ success: true, data: item });
// };

export const globalService = {
  globalSearch,
};