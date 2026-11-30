import { prisma } from "../config/db.js";
import bcrypt from "bcrypt";

export async function getSettings(req, res, next) {
  try {
    let settings = await prisma.settings.findFirst();
    if (!settings) {
      settings = await prisma.settings.create({
        data: { hotelName: "Berekah Hotel" },
      });
    }
    res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const data = req.body; 
    if (!data.hotelName) {
      return res.status(400).json({ success: false, message: "Hotel Name is required." });
    }

    const updatedSettings = await prisma.settings.update({
      where: { id: 1 },
      data: {
        hotelName: data.hotelName,
        tagline: data.tagline || null,
        email: data.email || null,
        phone: data.phone || null,
        description: data.description || null,
        address: data.address || null,
        city: data.city || null,
        country: data.country || null,
        whatsapp: data.whatsapp || null,
        telegram: data.telegram || null,
        mapLink: data.mapLink || null,
        acceptOrders: data.acceptOrders,
        deliveryOrders: data.deliveryOrders,
        pickupOrders: data.pickupOrders,
        dineInOrders: data.dineInOrders,
        minOrder: Number(data.minOrder) || 0,
        maxDeliveryDistance: Number(data.maxDeliveryDistance) || 20,
        roomBookings: data.roomBookings,
        venueBookings: data.venueBookings,
        checkInTime: data.checkInTime || "16:00",
        checkOutTime: data.checkOutTime || "10:00",
        notifyFoodOrder: data.notifyFoodOrder,
        notifyRoomBooking: data.notifyRoomBooking,
        notifyVenueBooking: data.notifyVenueBooking,
      },
    });

    res.status(200).json({ success: true, updatedSettings });
  } catch (error) {
    next(error);
  }
}

export async function getPublicSettings(req, res, next) {
  try {
    const settings = await prisma.settings.findFirst({
      select: {
        hotelName: true,
        tagline: true,
        email: true,
        phone: true,
        address: true,
        city : true,
        country: true, 
        description: true,
        whatsapp: true,
        telegram: true,
        mapLink: true,
        acceptOrders: true,
        deliveryOrders: true,
        pickupOrders: true,
        dineInOrders: true,
        minOrder: true,
        maxDeliveryDistance:true,
        roomBookings: true,
        venueBookings: true,
        checkInTime: true,
        checkOutTime: true,
      }
    });
    res.status(200).json({ success: true, settings });
  } catch (error) {
    next(error);
  }
}

export async function factoryReset(req, res, next) {
  try {
    const { password } = req.body;
    const adminId = req.staff.id; 

    // 1. Verify the admin's password
    const admin = await prisma.staff.findUnique({ where: { id: adminId } });
    const isMatch = await bcrypt.compare(password, admin.password);
    
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Incorrect password." });
    }

    // 2. Delete Data (Order is critical due to Foreign Keys)
    // Delete children first, then parents.
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.roomBooking.deleteMany({});
    await prisma.venueBooking.deleteMany({});
    await prisma.contactMessage.deleteMany({});
    await prisma.food.deleteMany({});
    await prisma.room.deleteMany({});
    await prisma.venue.deleteMany({});
    await prisma.customer.deleteMany({});
    
    // Delete all staff EXCEPT the current admin
    await prisma.staff.deleteMany({
      where: { id: { not: adminId } }
    });

    res.status(200).json({
      success: true,
      message: "System reset successfully. All business data has been cleared.",
    });
  } catch (error) {
    next(error);
  }
}
