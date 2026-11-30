import { prisma } from "../config/db.js";

export async function listRooms(req, res, next) {
  try {
    const rooms = await prisma.room.findMany({
      where: { isActive: true },
      orderBy: { roomNumber: "asc" },
    });
    res.status(200).json({
      success: true,
      rooms,
    });
  } catch (error) {
    next(error);
  }
}

export async function createRoom(req, res, next) {
  try {
    const {
      startRoomNumber,
      quantity = 1,
      roomName,
      roomType,
      price,
      guestNumber,
      facilities,
      description,
      roomImage,
    } = req.body;

    if (!startRoomNumber || !roomName || !roomType || !price || !guestNumber) {
      return res.status(400).json({
        success: false,
        message:
          "Room Number, Name, Type, Price, and Guest Number are required.",
      });
    }
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter proper Price",
      });
    }

    const qty = Number(quantity) || 1;
    if (qty < 1 || qty > 50) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be between 1 and 50.",
      });
    }

    const startNum = Number(startRoomNumber);
    if (!Number.isInteger(startNum) || startNum <= 0) {
      return res.status(400).json({
        success: false,
        message: "Starting Room Number must be a positive integer (e.g., 101).",
      });
    }
    const createdRooms = [];
    const errors = [];
    for (let i = 0; i < qty; i++) {
      const currentRoomNumber = String(startNum + i);

      const existing = await prisma.room.findUnique({
        where: { roomNumber: currentRoomNumber },
      });

      if (existing) {
        errors.push(currentRoomNumber);
        continue; 
      }

      const newRoom = await prisma.room.create({
        data: {
          roomNumber: currentRoomNumber,
          roomName,
          roomType,
          price: numPrice,
          guestNumber: Number(guestNumber),
          facilities: facilities || [],
          description: description || null,
          roomImage: roomImage || null,
          status: "AVAILABLE",
        },
      });
      createdRooms.push(newRoom);
    }

    if (errors.length > 0 && createdRooms.length === 0) {
      return res.status(409).json({
        success: false,
        message: `Room(s) ${errors.join(", ")} already exist. No new rooms created.`,
      });
    }

    res.status(201).json({
      success: true,
      message: `${createdRooms.length} room(s) created.${errors.length ? ` Skipped duplicates: ${errors.join(", ")}` : ""}`,
      rooms: createdRooms,
    });
  } catch (error) {
    next(error);
  }
}
export async function updateRoom(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = req.body;
    // Prevent roomNumber from being changed (immutable)
    delete data.roomNumber;
    delete data.isActive;
    const room = await prisma.room.update({
      where: { id },
      data,
    });
    res.status(200).json({
      success: true,
      message: "Room Updated",
      room,
    });
  } catch (error) {
    next(error);
  }
}
export async function updateRoomStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const newStatus = req.body.status?.toUpperCase();
    const allowed = ["AVAILABLE", "RESERVED", "OCCUPIED", "MAINTENANCE"];

    if (!allowed.includes(newStatus)) {
      return res.status(401).json({
        success: false,
        message: "Invalid Stattus",
      });
    }

    const room = await prisma.room.update({
      where: { id: id },
      data: {
        status: newStatus,
      },
    });
    res.status(200).json({
      success: true,
      message: "Status Changed",
      room,
    });
  } catch (error) {
    next(error);
  }
}
export async function deleteRoom(req, res, next) {
  try {
    const id = Number(req.params.id);
    const room = await prisma.room.findUnique({
      where: { id },
    });
    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room Not Found.",
      });
    }
    // We set isActive to false to hide it from the table
    await prisma.room.update({
      where: { id },
      data: { isActive: false },
    });

    res.status(200).json({
      success: true,
      message: "Room deleted.",
    });
  } catch (error) {
    next(error);
  }
}
export async function checkRoomAvailability(req, res, next) {
  try {
    const { roomType, checkIn, checkOut } = req.query;
    const newCheckIn = new Date(checkIn);
    const newCheckOut = new Date(checkOut);

    const activeRooms = await prisma.room.findMany({
      where: { isActive: true, roomType },
    });

    if (activeRooms.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid room type." });
    }

    const overlappingBookings = await prisma.roomBooking.findMany({
      where: {
        roomId: { in: activeRooms.map((r) => r.id) },
        status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
        AND: [
          { checkIn: { lt: newCheckOut } },
          { checkOut: { gt: newCheckIn } },
        ],
      },
      select: { roomId: true },
    });

    const bookedRoomIds = overlappingBookings.map((b) => b.roomId);

    const freeRooms = activeRooms.filter(
      (room) => !bookedRoomIds.includes(room.id),
    );

    if (freeRooms.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "No rooms available for these dates. Please try different dates.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `✓ ${freeRooms.length} rooms available for these dates.`,
    });
  } catch (error) {
    next(error);
  }
}
