import { prisma } from "../config/db.js";

async function venueCodeGenerator() {
  const count = await prisma.venue.count();
  return `VEN-${String(count + 1).padStart(3, "0")}`;
}
export async function listVenues(req, res, next) {
  try {
    const venues = await prisma.venue.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
    return res.status(200).json({
      success: true,
      venues,
    });
  } catch (error) {
    next(error);
  }
}
export async function createVenue(req, res, next) {
  try {
    const { name, category, capacity, price, facilities, description, image } =
      req.body;
    if (!name || !category || !capacity || !price || !facilities) {
      return res.status(400).json({
        success: false,
        message: "Name, Category, Capaciy, Price and Facilities are required !",
      });
    }
    const allowdVenueCategory = [
      "CONFERENCE",
      "WEDDING",
      "WORKSHOP",
      "OUTDOOR",
      "OTHER",
    ];
    if (!allowdVenueCategory.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Category",
      });
    }
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter proper Price",
      });
    }

    const venue = await prisma.venue.create({
      data: {
        venueCode: await venueCodeGenerator(),
        name,
        category,
        capacity: Number(capacity),
        price: numPrice,
        facilities: facilities || [],
        description: description || null,
        image: image || null,
        status: "AVAILABLE",
      },
    });

    return res.status(201).json({
      success: true,
      message: "Venue Created",
      venue,
    });
  } catch (error) {
    next(error);
  }
}
export async function updateVenue(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.venue.findUnique({ where: { id } });
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Venue not found." });
    }

    const {
      name,
      category,
      capacity,
      price,
      facilities,
      description,
      image,
      status,
    } = req.body;

    const data = {};
    if (name !== undefined) data.name = name;
    if (category !== undefined) data.category = category;
    if (capacity !== undefined) data.capacity = Number(capacity);
    if (price !== undefined) data.price = Number(price);
    if (facilities !== undefined) data.facilities = facilities;
    if (description !== undefined) data.description = description || null;
    if (image !== undefined) data.image = image || null;
    if (status !== undefined) data.status = status;

    const venue = await prisma.venue.update({ where: { id }, data });

    return res.status(200).json({
      success: true,
      message: "Venue updated.",
      venue,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateVenueStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const newStatus = req.body.status?.toUpperCase();
    const exist = await prisma.venue.findUnique({
      where: { id },
    });
    if (!exist) {
      return res.status(404).json({
        success: false,
        message: "Venue Not Found",
      });
    }
    const allowdStatus = ["AVAILABLE", "BOOKED", "MAINTENANCE"];
    if (!allowdStatus.includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Status",
      });
    }
    const updatedStatus = await prisma.venue.update({
      where: { id },
      data: { status: newStatus },
    });

    return res.status(200).json({
      success: true,
      message: "Status Changed",
      updatedStatus,
    });
  } catch (error) {
    next(error);
  }
}
export async function deleteVenue(req, res, next) {
  try {
    const id = Number(req.params.id);
    const exist = await prisma.venue.findUnique({
      where: { id },
    });
    if (!exist) {
      return res.status(404).json({
        success: false,
        message: "Venue Not Found",
      });
    }
     await prisma.venue.update({
      where: { id },
      data: { isActive: false },
    });

    return res.status(200).json({
      success: true,
      message: "Venue Deleted",
    });
  } catch (error) {
    next(error);
  }
}

export async function checkVenueAvailability(req, res, next) {
  try {
    const { venueId, eventDate } = req.query;
    const newEventDate = new Date(eventDate);
    
    const startOfDay = new Date(newEventDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(newEventDate);
    endOfDay.setHours(23, 59, 59, 999);

    const overlappingBooking = await prisma.venueBooking.findFirst({
      where: {
        venueId: Number(venueId),
        status: { in: ["PENDING", "CONFIRMED"] },
        eventDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    if (overlappingBooking) {
      return res.status(400).json({
        success: false,
        message: "This venue is already booked for the selected date.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "✓ Venue is available for this date.",
    });
  } catch (error) {
    next(error);
  }
}

