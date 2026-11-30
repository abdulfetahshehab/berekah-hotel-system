import { prisma } from "../config/db.js";

export async function getDashboardData(req, res, next) {
  try {
    const today = new Date();

    const startTime = new Date(today);
    startTime.setHours(0, 0, 0, 0);

    const endTime = new Date(today);
    endTime.setHours(23, 59, 59, 999);
    const todayOrderRevenue = await prisma.order.aggregate({
      where: {
        status: "COMPLETED",
        createdAt: { gte: startTime, lte: endTime },
      },
      _sum: { total: true },
    });
    const todayRoomRevenue = await prisma.roomBooking.aggregate({
      where: {
        status: "CHECKED_OUT",
        createdAt: { gte: startTime, lte: endTime },
      },
      _sum: { total: true },
    });
    const todayVenueRevenue = await prisma.venueBooking.aggregate({
      where: {
        status: "COMPLETED",
        createdAt: { gte: startTime, lte: endTime },
      },
      _sum: { amount: true },
    });
    const todayRevenue =
      Number(todayOrderRevenue._sum.total || 0) +
      Number(todayRoomRevenue._sum.total || 0) +
      Number(todayVenueRevenue._sum.amount || 0);
    const todayOrders = await prisma.order.count({
      where: {
        createdAt: { gte: startTime, lte: endTime },
      },
    });
    const todayRoomBookings = await prisma.roomBooking.count({
      where: {
        createdAt: { gte: startTime, lte: endTime },
      },
    });
    const todayVenueBookings = await prisma.venueBooking.count({
      where: {
        createdAt: { gte: startTime, lte: endTime },
      },
    });
    const rooms = await prisma.room.findMany({
      where: {
        isActive: true,
      },
    });
    const availableRoom = rooms.filter((r) => r.status === "AVAILABLE").length;
    const occupiedRoom = rooms.filter((r) => r.status === "OCCUPIED").length;
    const reservedRoom = rooms.filter((r) => r.status === "RESERVED").length;
    const maintenanceRoom = rooms.filter(
      (r) => r.status === "MAINTENANCE",
    ).length;
    const totalRoom = rooms.length;

    const recentOrder = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { customer: { select: { name: true } } },
    });
    const recentRoomBookings = await prisma.roomBooking.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        customer: { select: { name: true } },
        room: { select: { roomType: true, roomNumber: true } },
      },
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const chartOrders = await prisma.order.findMany({
      where: { status: "COMPLETED", createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true, total: true },
    });
    const chartBookings = await prisma.roomBooking.findMany({
      where: { status: "CHECKED_OUT", createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true, total: true },
    });

    const revenueChartData = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      revenueChartData[d.toLocaleDateString("en-GB", { weekday: "short" })] = 0;
    }

    chartOrders.forEach((o) => {
      const day = new Date(o.createdAt).toLocaleDateString("en-GB", {
        weekday: "short",
      });
      if (revenueChartData[day] !== undefined)
        revenueChartData[day] += Number(o.total);
    });
    chartBookings.forEach((b) => {
      const day = new Date(b.createdAt).toLocaleDateString("en-GB", {
        weekday: "short",
      });
      if (revenueChartData[day] !== undefined)
        revenueChartData[day] += Number(b.total);
    });

    return res.status(200).json({
      success: true,
      data: {
        todayRevenue,
        todayOrders,
        todayRoomBookings,
        todayVenueBookings,
        availableRoom,
        occupiedRoom,
        reservedRoom,
        maintenanceRoom,
        totalRoom,
        recentOrder,
        recentRoomBookings,
        revenueChartData,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getNotificationCount(req, res, next) {
  try {
    const settings = await prisma.settings.findFirst();

    let totalCount = 0;
    let details = [];

    // 1. Messages (Always active)
    const unreadMessages = await prisma.contactMessage.count({
      where: { status: "UNREAD" },
    });
    if (unreadMessages > 0) {
      totalCount += unreadMessages;
      details.push({ type: "message", count: unreadMessages, label: "Unread message(s)" });
    }

    // 2. Food Orders (If enabled)
    if (settings?.notifyFoodOrder !== false) {
      const pendingOrders = await prisma.order.count({
        where: { status: "PENDING" },
      });
      if (pendingOrders > 0) {
        totalCount += pendingOrders;
        details.push({ type: "order", count: pendingOrders, label: "New food order(s)" });
      }
    }

    // 3. Room Bookings (If enabled)
    if (settings?.notifyRoomBooking !== false) {
      const pendingRoomBookings = await prisma.roomBooking.count({
        where: { status: "PENDING" },
      });
      if (pendingRoomBookings > 0) {
        totalCount += pendingRoomBookings;
        details.push({ type: "room", count: pendingRoomBookings, label: "New room booking(s)" });
      }
    }

    // 4. Venue Bookings (If enabled)
    if (settings?.notifyVenueBooking !== false) {
      const pendingVenueBookings = await prisma.venueBooking.count({
        where: { status: "PENDING" },
      });
      if (pendingVenueBookings > 0) {
        totalCount += pendingVenueBookings;
        details.push({ type: "venue", count: pendingVenueBookings, label: "New venue booking(s)" });
      }
    }

    res.status(200).json({
      success: true,
      count: totalCount,
      details,
    });
  } catch (error) {
    next(error);
  }
}

