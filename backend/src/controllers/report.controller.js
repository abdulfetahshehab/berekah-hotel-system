import { prisma } from "../config/db.js";

export async function getReportSummary(req, res, next) {
  try {
    let start, end;
    const now = new Date();

    const { startDate, endDate } = req.query;
    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      end = now;
    }

    // 1. Revenue Aggregations
    const foodRevenue = await prisma.order.aggregate({
      where: { status: "COMPLETED", createdAt: { gte: start, lte: end } },
      _sum: { total: true },
    });
    const roomRevenue = await prisma.roomBooking.aggregate({
      where: {
        status: { in: ["CHECKED_OUT", "CONFIRMED", "CHECKED_IN"] },
        createdAt: { gte: start, lte: end },
      },
      _sum: { total: true },
    });
    const venueRevenue = await prisma.venueBooking.aggregate({
      where: { status: "COMPLETED", createdAt: { gte: start, lte: end } },
      _sum: { amount: true },
    });

    const foodRev = Number(foodRevenue._sum.total || 0);
    const roomRev = Number(roomRevenue._sum.total || 0);
    const venueRev = Number(venueRevenue._sum.amount || 0);
    const totalRevenue = foodRev + roomRev + venueRev;

    // 2. Orders Data
    const orders = await prisma.order.findMany({
      where: { createdAt: { gte: start, lte: end } },
    });
    const totalOrders = orders.length;
    const completedOrders = orders.filter(
      (o) => o.status === "COMPLETED",
    ).length;
    const cancelledOrders = orders.filter(
      (o) => o.status === "CANCELLED",
    ).length;
    const processingOrders = orders.filter((o) =>
      ["PENDING", "CONFIRMED", "PREPARING", "READY"].includes(o.status),
    ).length;

    const deliveryOrders = orders.filter(
      (o) => o.orderType === "DELIVERY",
    ).length;
    const pickupOrders = orders.filter((o) => o.orderType === "PICKUP").length;
    const dineInOrders = orders.filter((o) => o.orderType === "DINE_IN").length;

    // 3. Room Bookings Data
    const roomBookings = await prisma.roomBooking.findMany({
      where: { createdAt: { gte: start, lte: end } },
      include: { room: { select: { roomType: true } } },
    });
    const totalRoomB = roomBookings.length;
    const confirmedRoomB = roomBookings.filter(
      (b) => b.status === "CONFIRMED",
    ).length;
    const cancelledRoomB = roomBookings.filter(
      (b) => b.status === "CANCELLED",
    ).length;
    const checkedInRoomB = roomBookings.filter(
      (b) => b.status === "CHECKED_IN",
    ).length;
    const checkedOutRoomB = roomBookings.filter(
      (b) => b.status === "CHECKED_OUT",
    ).length;

    // 4. Venue Bookings Data
    const venueBookings = await prisma.venueBooking.findMany({
      where: { createdAt: { gte: start, lte: end } },
      include: { venue: { select: { category: true } } },
    });
    const totalEvents = venueBookings.length;
    const confirmedEvents = venueBookings.filter(
      (b) => b.status === "CONFIRMED",
    ).length;
    const cancelledEvents = venueBookings.filter(
      (b) => b.status === "CANCELLED",
    ).length;
    const completedEvents = venueBookings.filter(
      (b) => b.status === "COMPLETED",
    ).length;

    const conferenceEvents = venueBookings.filter(
      (b) => b.venue.category === "CONFERENCE",
    ).length;
    const weddingEvents = venueBookings.filter(
      (b) => b.venue.category === "WEDDING",
    ).length;
    // 5. Dynamic Room Type Breakdown
    const roomTypeStats = {};

    roomBookings.forEach((b) => {
      const type = b.room.roomType;
      if (!roomTypeStats[type]) {
        roomTypeStats[type] = { booked: 0, cancelled: 0, revenue: 0 };
      }

      if (b.status === "CANCELLED") {
        roomTypeStats[type].cancelled++;
      } else {
        roomTypeStats[type].booked++;
        roomTypeStats[type].revenue += Number(b.total);
      }
    });
    roomBookings.forEach((b) => {
      const type = b.room.roomType;
      if (roomTypeStats[type]) {
        if (b.status === "CANCELLED") roomTypeStats[type].cancelled++;
        else {
          roomTypeStats[type].booked++;
          roomTypeStats[type].revenue += Number(b.total);
        }
      }
    });
    const topFoods = await prisma.orderItem.groupBy({
      by: ["foodName"],
      where: {
        order: {
          createdAt: { gte: start, lte: end },
          status: "COMPLETED",
        },
      },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 2,
    });

    res.status(200).json({
      success: true,
      reports: {
        foodRev,
        roomRev,
        venueRev,
        totalRevenue,
        totalOrders,
        completedOrders,
        cancelledOrders,
        processingOrders,
        deliveryOrders,
        pickupOrders,
        dineInOrders,
        totalRoomB,
        confirmedRoomB,
        cancelledRoomB,
        checkedInRoomB,
        checkedOutRoomB,
        totalEvents,
        confirmedEvents,
        cancelledEvents,
        completedEvents,
        conferenceEvents,
        weddingEvents,
        roomTypeStats,
        topFoods,
      },
    });
  } catch (error) {
    next(error);
  }
}
