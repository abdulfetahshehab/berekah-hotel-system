import { prisma } from "../config/db.js";

async function customerCodeGenerator() {
  const count = await prisma.customer.count();
  return `CUS-${String(count + 1).padStart(4, "0")}`;
}
export async function listCustomer(req, res, next) {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: {
            orders: true,
            roomBookings: true,
            venueBookings: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      customers,
    });
  } catch (error) {
    next(error);
  }
}
export async function createCustomer(req, res, next) {
  try {
    const { name, phone, email, status, notes } = req.body;
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name and Phone are  required",
      });
    }
    const exist = await prisma.customer.findFirst({
      where: { phone },
    });
    if (exist) {
      return res.status(400).json({
        success: false,
        message: "Customer with this phone already exists.",
      });
    }
    const newCustomer = await prisma.customer.create({
      data: {
        customerCode: customerCodeGenerator(),
        name,
        phone,
        email: email || null,
        status: status ? status.toUpperCase() : "ACTIVE",
        notes: notes || null,
      },
    });
    res.status(201).json({
      success: true,
      message: "Customer Created",
      customer: newCustomer,
    });
  } catch (error) {
    next(error);
  }
}
export async function updateCustomerStatus(req, res, next) {
  try {
    const id = Number(req.params.id);

    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) {
      return res
        .status(404)
        .json({ success: false, message: "Customer not found." });
    }
    const newStatus = customer.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    await prisma.customer.update({
      where: { id },
      data: { status: newStatus },
    });
    return res.status(200).json({
      success: true,
      message: `Status changed to ${newStatus}.`,
    });
  } catch (error) {
    next(error);
  }
}
