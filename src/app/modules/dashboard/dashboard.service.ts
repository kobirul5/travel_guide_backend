import prisma from "../../../shared/prisma";

const getAll = async () => {
  // Total counts
  const [totalUsers, totalRestaurants, totalBars, totalHotels, totalVisitors, totalSponsors] =
    await Promise.all([
      prisma.user.count(),
      prisma.restaurants.count(),
      prisma.bars.count(),
      prisma.hotels.count(),
      prisma.visitor.count(),
      prisma.sponsor.count(),
    ]);

  // Today (Asia/Dhaka)
  const today = new Date();
  const offset = 6 * 60; // Dhaka = UTC+6
  const todayDhaka = new Date(today.getTime() + offset * 60 * 1000);

  // 7 days ago in Dhaka time
  const sevenDaysAgoDhaka = new Date(todayDhaka);
  sevenDaysAgoDhaka.setDate(todayDhaka.getDate() - 6);

  // MongoDB aggregation (Asia/Dhaka timezone)
  const rawResult: any = await prisma.$runCommandRaw({
    aggregate: "Visitor",
    pipeline: [
      { $match: { createdAt: { $gte: sevenDaysAgoDhaka } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Dhaka", // Dhaka timezone
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ],
    cursor: {},
  });

 // Map date -> number
const visitorsMap: Map<string, number> = new Map(
  rawResult.cursor?.firstBatch?.map((v: any) => [v._id, v.count]) || []
);

const last7DaysVisitors: { date: string; count: number }[] = [];

for (let i = 0; i < 7; i++) {
  const d = new Date(sevenDaysAgoDhaka);
  d.setDate(sevenDaysAgoDhaka.getDate() + i);
  const dateStr = d.toISOString().split("T")[0]; // YYYY-MM-DD
  const count = visitorsMap.get(dateStr) ?? 0; // Use nullish coalescing to ensure number
  last7DaysVisitors.push({ date: dateStr, count });
}


  return {
    totalUsers,
    totalRestaurants,
    totalBars,
    totalHotels,
    totalVisitors,
    totalSponsors
    // last7DaysVisitors,
  };
};


const saveVisitor = async () => {
  const result = await prisma.visitor.create({
    data: {},
  });
  return result;
};

export const dashboardService = {
  getAll,
  saveVisitor,
};
