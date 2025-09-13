import prisma from "../../../shared/prisma";

const getAll = async () => {
  // 1️⃣ Total counts
  const [totalUsers, totalRestaurants, totalBars, totalHotels, totalVisitors, totalSponsors] =
    await Promise.all([
      prisma.user.count(),
      prisma.restaurants.count(),
      prisma.bars.count(),
      prisma.hotels.count(),
      prisma.visitor.count(),
      prisma.sponsor.count(),
    ]);

  // 2️⃣ Generate last 7 days array (UTC-based)
  const todayUTC = new Date();
  const last7DaysVisitors: { date: string; count: number }[] = [];

  for (let i = 6; i >= 0; i--) {
    // Compute the day in UTC
    const d = new Date(todayUTC.getTime() - i * 24 * 60 * 60 * 1000);

    // Start and end of that day in UTC
    const startUTC = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
    const endUTC = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));

    // Count visitors for that day
    const count = await prisma.visitor.count({
      where: {
        createdAt: { gte: startUTC, lte: endUTC },
      },
    });

    // Use YYYY-MM-DD in UTC for date field
    const dateStr = startUTC.toISOString().split("T")[0];
    last7DaysVisitors.push({ date: dateStr, count });
  }

  // 3️⃣ Return final stats
  return {
    totalUsers,
    totalRestaurants,
    totalBars,
    totalHotels,
    totalVisitors,
    totalSponsors,
    last7DaysVisitors,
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
