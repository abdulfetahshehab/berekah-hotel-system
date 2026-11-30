import { prisma } from "../config/db.js";

async function customerCodeGenerator() {
  const count = await prisma.customer.count();
  return `CUS-${String(count + 1).padStart(4, "0")}`;
}

async function roomCodeGenerator() {
  const count = await prisma.roomBooking.count();
  return `BRK-R${String(count + 1).padStart(4, "0")}`;
}

export async function createRoomBooking(req, res, next) {
  try {
    const {
      selectedRoomType,
      checkIn,
      checkOut,
      guests,
      notes,
      name,
      phone,
      email,
      paymentMethod,
      paymentReference,
    } = req.body;

    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    let customer = await prisma.customer.findFirst({
      where: { phone },
    });
    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          customerCode: await customerCodeGenerator(),
          name: name,
          phone,
          email: email || null,
        },
      });
    }

    const customerId = customer.id;

    const room = await prisma.room.findFirst({
      where: {
        roomType: selectedRoomType,
        isActive: true,
      },
    });
    if (!room) {
      return res.status(400).json({
        success: false,
        message:
          "Sorry all this type room is reserved, please choose another type",
      });
    }

    const activeRooms = await prisma.room.findMany({
      where: { isActive: true, roomType: selectedRoomType },
    });

    const overlappingBookings = await prisma.roomBooking.findMany({
      where: {
        roomId: { in: activeRooms.map((r) => r.id) },
        status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
        AND: [{ checkIn: { lt: endDate } }, { checkOut: { gt: startDate } }],
      },
      select: { roomId: true },
    });

    const bookedRoomIds = overlappingBookings.map((b) => b.roomId);
    const freeRoom = activeRooms.find((r) => !bookedRoomIds.includes(r.id));

    if (!freeRoom) {
      return res.status(400).json({
        success: false,
        message: "Sorry, no rooms available for these dates.",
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

    const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const total = nights * Number(room.price);

    const bookingNumber = await roomCodeGenerator();
    const booking = await prisma.roomBooking.create({
      data: {
        bookingNumber,
        customerId,
        roomId: freeRoom.id,
        checkIn: startDate,
        checkOut: endDate,
        nights,
        total,
        notes: notes || null,
        pricePerNight: room.price,
        guestCount: Number(guests) || 1,
        paymentMethodId: paymentRecord.id,
        paymentReference: paymentReference || "",
        status: "PENDING",
      },
    });

    res.status(201).json({
      success: true,
      message: "Booking received. Please pay to confirm.",
      booking: {
        bookingNumber: booking.bookingNumber,
        roomNumber: room.roomNumber,
        roomName: room.roomName,
        nights,
        total,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function listBookings(req, res, next) {
  try {
    const bookings = await prisma.roomBooking.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        bookingNumber: true,
        checkIn: true,
        checkOut: true,
        pricePerNight: true,
        total: true,
        status: true,
        nights: true,
        notes: true,
        guestCount: true,
        paymentReference: true,
        customer: { select: { name: true, phone: true, email: true } },
        room: { select: { roomName: true, roomType: true, roomNumber: true } },
        paymentMethod: { select: { code: true } },
        createdAt: true,
      },
    });
    res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const bookingId = Number(req.params.id);
    const status = req.body.status;
    let roomStatus = "";

    const allowedStatus = [
      "PENDING",
      "CONFIRMED",
      "CHECKED_IN",
      "CANCELLED",
      "CHECKED_OUT",
    ];
    if (!allowedStatus.includes(status)) {
      return res.status(401).json({
        success: false,
        message: `Invalid Status: ${status}`,
      });
    }

    const updatedBooking = await prisma.roomBooking.update({
      where: { id: bookingId },
      data: { status: status },
    });
    // if (status === "CONFIRMED" || status === "PENDING") {
    //   roomStatus = "RESERVED";
    // }
    // if (status === "CHECKED_IN") {
    //   roomStatus = "OCCUPIED";
    // }
    // if (status === "CHECKED_OUT" || status === "CANCELLED") {
    //   roomStatus = "AVAILABLE";
    // }

    // if (roomStatus) {
    //   await prisma.room.update({
    //     where: { id: updatedBooking.roomId },
    //     data: { status: roomStatus },
    //   });
    // }
    res.status(200).json({
      success: true,
      message: "Status Updated",
      updatedBooking,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminCreateBooking(req, res, next) {
  try {
    const {
      customerName,
      phone,
      email,
      roomId,
      checkIn,
      checkOut,
      guestCount,
      paymentMethod,
      paymentReference,
      notes,
    } = req.body;

    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    const room = await prisma.room.findUnique({
      where: { id: Number(roomId) },
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found.",
      });
    }

    if (!room.isActive) {
      return res
        .status(400)
        .json({ success: false, message: "This room is not active." });
    }

    const overlappingBooking = await prisma.roomBooking.findFirst({
      where: {
        roomId: room.id,
        status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
        AND: [{ checkIn: { lt: endDate } }, { checkOut: { gt: startDate } }],
      },
    });

    if (overlappingBooking) {
      return res.status(400).json({
        success: false,
        message: "This room is already booked for the selected dates.",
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
    const customerId = customer.id;

    // 3. Find payment method
    const paymentRecord = await prisma.paymentMethod.findFirst({
      where: { code: paymentMethod.toUpperCase() },
    });
    if (!paymentRecord) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    // 4. Calculate nights and total
    const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const total = nights * Number(room.price);

    // 5. Create booking
    const bookingNumber = await roomCodeGenerator();
    const booking = await prisma.roomBooking.create({
      data: {
        bookingNumber,
        customerId,
        roomId: room.id,
        checkIn: startDate,
        checkOut: endDate,
        nights,
        total,
        notes: notes || null,
        pricePerNight: room.price,
        guestCount: Number(guestCount) || 1,
        paymentMethodId: paymentRecord.id,
        paymentReference: paymentReference || "",
        status: "CONFIRMED",
      },
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      booking: {
        bookingNumber: booking.bookingNumber,
        roomNumber: room.roomNumber,
        roomName: room.roomName,
        nights,
        total,
      },
    });
  } catch (error) {
    next(error);
  }
}
