import prisma from "../../../shared/prisma";

const globalSearch = async (keyword: string) => {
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

  // সব data merge এবং type add করা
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



export const globalService = {
  globalSearch,
};