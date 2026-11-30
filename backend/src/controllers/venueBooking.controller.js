import { prisma } from "../config/db.js";

async function venueBookingCodeGenerator() {
  const count = await prisma.venueBooking.count();
  return `BRK-V${String(count + 1).padStart(4, "0")}`;
}

async function customerCodeGenerator() {
  const count = await prisma.customer.count();
  return `CUS-${String(count + 1).padStart(4, "0")}`;
}

export async function createVenueBooking(req, res, next) {
  try {
    const {
      venueId,
      customerName,
      phone,
      email,
      eventType,
      eventDate,
      paymentMethod,
      paymentReference,
      notes,
      status,
    } = req.body;


    const eventDateObj = new Date(eventDate);

    const venue = await prisma.venue.findFirst({
      where: { id: Number(venueId), isActive: true, status: "AVAILABLE" },
    });
    if (!venue) {
      return res.status(404).json({
        success: false,
        message: "Venue not found or not available.",
      });
    }

    let customer = await prisma.customer.findFirst({ where: { phone } });
    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          customerCode: await customerCodeGenerator(),
          name: customerName,
          phone,
          email: email || null,
        },
      });
    }

    const paymentRecord = await prisma.paymentMethod.findFirst({
      where: { code: paymentMethod.toUpperCase() },
    });
    if (!paymentRecord) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid payment method." });
    }

    const startOfDay = new Date(eventDateObj);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(eventDateObj);
    endOfDay.setHours(23, 59, 59, 999);

    const existingBooking = await prisma.venueBooking.findFirst({
      where: {
        venueId: venue.id,
        status: { in: ["PENDING", "CONFIRMED"] },
        eventDate: { gte: startOfDay, lte: endOfDay },
      },
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: "Sorry, this venue is already booked for this date.",
      });
    }

    const bookingNumber = await venueBookingCodeGenerator();
    const booking = await prisma.venueBooking.create({
      data: {
        bookingNumber,
        customerId: customer.id,
        venueId: venue.id,
        eventType,
        eventDate: eventDateObj,
        guestCount: venue.capacity,
        amount: venue.price,
        paymentMethodId: paymentRecord.id,
        paymentReference: paymentReference || "",
        notes: notes || null,
        status: status || "PENDING",
      },
    });


    res.status(201).json({
      success: true,
      message: "Booking received. Please pay to confirm.",
      booking: {
        bookingNumber: booking.bookingNumber,
        venueName: venue.name,
        capacity: venue.capacity,
        eventDate: eventDateObj.toISOString().split("T")[0],
        amount: Number(venue.price),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function listVenueBookings(req, res, next) {
  try {
    const venuebookings = await prisma.venueBooking.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        bookingNumber: true,
        eventDate: true,
        eventType: true,
        amount: true,
        status: true,
        venueId: true,
        notes: true,
        guestCount: true,
        paymentReference: true,
        createdAt: true,
        customer: { select: { name: true, phone: true, email: true } },
        venue: { select: { name: true, category: true, venueCode: true } },
        paymentMethod: { select: { code: true } },
      },
    });
    res.status(200).json({ success: true, venuebookings });
  } catch (error) {
    next(error);
  }
}

export async function updateVenueBookingStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const newStatus = req.body.status?.toUpperCase();

    const allowed = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
    if (!allowed.includes(newStatus)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status." });
    }

    const booking = await prisma.venueBooking.findUnique({
      where: { id },
      select: { id: true, venueId: true },
    });
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    }

    const updated = await prisma.venueBooking.update({
      where: { id },
      data: { status: newStatus },
    });

    // Sync venue status
    // if (newStatus === "CONFIRMED" || newStatus === "PENDING") {
    //   await prisma.venue.update({
    //     where: { id: booking.venueId },
    //     data: { status: "BOOKED" },
    //   });
    // }
    // if (newStatus === "COMPLETED" || newStatus === "CANCELLED" ) {
    //   await prisma.venue.update({
    //     where: { id: booking.venueId },
    //     data: { status: "AVAILABLE" },
    //   });
    // }

    res.status(200).json({
      success: true,
      message: "Status updated.",
      booking: updated,
    });
  } catch (error) {
    next(error);
  }
}
