import { prisma } from "../config/db.js";
import nodeCron from "node-cron";

async function runTasks() {
  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

  // =========================================================
  //  ROOM BOOKINGS
  // =========================================================

  // 1a. Auto Check-Out (Rooms)
  const endedRoomBookings = await prisma.roomBooking.findMany({
    where: {
      status:{ in:["CHECKED_IN", "CONFIRMED"]},
      checkOut: { lt: currentDate },
    },
    select: { id: true, roomId: true },
  });

  if (endedRoomBookings.length > 0) {
    await prisma.roomBooking.updateMany({
      where: { id: { in: endedRoomBookings.map((e) => e.id) } },
      data: { status: "CHECKED_OUT" },
    });
    await prisma.room.updateMany({
      where: { id: { in: endedRoomBookings.map((e) => e.roomId) } },
      data: { status: "AVAILABLE" },
    });
    console.log(`✅ Auto Check-Out: ${endedRoomBookings.length} room(s)`);
  }

  // 1b. Auto Cancel Expired Pending Room Bookings
  const expiredRoomBookings = await prisma.roomBooking.findMany({
    where: {
      status: "PENDING",
      createdAt: { lt: twoHoursAgo },
    },
    select: { id: true, roomId: true },
  });

  if (expiredRoomBookings.length > 0) {
    await prisma.roomBooking.updateMany({
      where: { id: { in: expiredRoomBookings.map((e) => e.id) } },
      data: { status: "CANCELLED" },
    });
    await prisma.room.updateMany({
      where: { id: { in: expiredRoomBookings.map((e) => e.roomId) } },
      data: { status: "AVAILABLE" },
    });
    console.log(`✅ Updated ${expiredRoomBookings.length} rooms to CANCELLED.`);
  } else {
    console.log(`✅ No expired room bookings found.`);
  }

  // =========================================================
  //  VENUE BOOKINGS
  // =========================================================

  // 2a. Auto Complete (Venues)
  const endedVenueBookings = await prisma.venueBooking.findMany({
    where: {
      status: "CONFIRMED",
      eventDate: { lt: currentDate },
    },
    select: { id: true, venueId: true },
  });

  if (endedVenueBookings.length > 0) {
    await prisma.venueBooking.updateMany({
      where: { id: { in: endedVenueBookings.map((e) => e.id) } },
      data: { status: "COMPLETED" },
    });
    await prisma.venue.updateMany({
      where: { id: { in: endedVenueBookings.map((e) => e.venueId) } },
      data: { status: "AVAILABLE" },
    });
    console.log(
      `✅ Auto Complete: ${endedVenueBookings.length} venue event(s)`,
    );
  }

  // 2b. Auto Cancel Expired Pending Venue Bookings
  const expiredVenueBookings = await prisma.venueBooking.findMany({
    where: {
      status: "PENDING",
      createdAt: { lt: twoHoursAgo },
    },
    select: { id: true, venueId: true },
  });

  if (expiredVenueBookings.length > 0) {
    await prisma.venueBooking.updateMany({
      where: { id: { in: expiredVenueBookings.map((e) => e.id) } },
      data: { status: "CANCELLED" },
    });
    await prisma.venue.updateMany({
      where: { id: { in: expiredVenueBookings.map((e) => e.venueId) } },
      data: { status: "AVAILABLE" },
    });
    console.log(
      `❌ Auto Cancel Venue: ${expiredVenueBookings.length} booking(s)`,
    );
  } else {
    console.log(`✅ No expired venue bookings found.`);
  }
}
 
export default function startCronJobs() {
  // Run every minute for testing. Change to '0 0 * * *' for daily at midnight.
  nodeCron.schedule("* * * * *", async () => {
    console.log("⏳ Cron Job: Checking for expired bookings...");
    try {
      await runTasks();
    } catch (error) {
      console.error("❌ Cron Job Failed:", error);
    }
  });

  console.log("🕐 Cron Job started (running every minute).");
}
