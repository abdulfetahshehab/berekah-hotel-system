import { prisma } from "../config/db.js";

function customerCodeGenerator() {
  return `CUS-${Math.floor(1000 + Math.random() * 9000)}`;
}
function orderNumberGenerator() {
  return `BRK-${Math.floor(1000 + Math.random() * 9000)}`;
}
async function cancelExpiredOrders() {
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  await prisma.order.updateMany({
    where: {
      status: "PENDING",
      createdAt: { lt: twoHoursAgo },
    },
    data: { status: "CANCELLED" },
  });
}
export async function createOrder(req, res, next) {
  try {
    const {
      customerName,
      phone,
      orderType,
      payment,
      address,
      deliveryDistance,
      deliveryFee,
      tableRoom,
      notes,
      items,
    } = req.body;

    let customer = await prisma.customer.findFirst({ where: { phone } });

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          customerCode: customerCodeGenerator(),
          name: customerName,
          phone,
        },
      });
    }
    const customerId = customer.id;

    const paymentMethodRecord = await prisma.paymentMethod.findFirst({
      where: { code: payment.method.toUpperCase() },
      select: { id: true },
    });
    if (!paymentMethodRecord) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }
    const hotelSettings = await prisma.settings.findFirst();
    const maxAllowedKm = hotelSettings?.maxDeliveryDistance || 20;
    const orderTypeEnum =
      orderType === "delivery"
        ? "DELIVERY"
        : orderType === "pickup"
          ? "PICKUP"
          : "DINE_IN";
    if (orderTypeEnum === "DELIVERY") {
      let requestedKm = 0;

      if (deliveryDistance) {
        const parts = deliveryDistance.split(/[-–]/);
        requestedKm = Math.max(
          ...parts.map((p) => parseInt(p.replace(/\D/g, ""), 10) || 0),
        );
      }

      if (requestedKm > maxAllowedKm) {
        return res.status(400).json({
          success: false,
          message: `We only deliver up to ${maxAllowedKm} km. You selected ${requestedKm} km.`,
        });
      }
    }
    const orderItemsData = [];
    let serverSubtotal = 0;

    for (const item of items) {
      const food = await prisma.food.findUnique({ where: { id: item.foodId } });

      if (!food) {
        return res.status(400).json({
          success: false,
          message: `Food with id ${item.foodId} not found.`,
        });
      }

      if (food.status !== "AVAILABLE" || !food.isActive) {
        return res.status(400).json({
          success: false,
          message: `"${food.name}" is currently unavailable.`,
        });
      }

      const itemTotal = Number(food.price) * item.quantity;
      serverSubtotal += itemTotal;

      orderItemsData.push({
        foodId: food.id,
        foodName: food.name,
        price: food.price,
        quantity: item.quantity,
      });
    }
    const serverTotal = serverSubtotal + Number(deliveryFee || 0);

    const orderNumber = orderNumberGenerator();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId,
        orderType: orderTypeEnum,
        address,
        deliveryDistance,
        deliveryFee,
        tableRoom,
        paymentMethodId: paymentMethodRecord.id,
        paymentReference: payment.reference || "",
        notes,
        subtotal: serverSubtotal,
        total: serverTotal,
        items: { create: orderItemsData },
      },
    });

    res.status(201).json({
      success: true,
      message: "Your Order is Placed ",
      order: { orderNumber },
    });
  } catch (error) {
    next(error);
  }
}

export async function listOrders(req, res, next) {
  try {
    await cancelExpiredOrders();
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        total: true,
        orderType: true,
        orderNumber: true,
        status: true,
        createdAt: true,
        paymentReference: true,
        customer: {
          select: {
            name: true,
            phone: true,
          },
        },
        paymentMethod: {
          select: {
            code: true,
          },
        },
        items: true,
      },
    });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const status = req.body.status;
    const allowed = [
      "PENDING",
      "CONFIRMED",
      "PREPARING",
      "READY",
      "COMPLETED",
      "CANCELLED",
    ];
    if (!allowed.includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status." });
    }
    const updatedStatus = await prisma.order.update({
      where: { id },
      data: { status },
    });

    res.status(200).json({
      success: true,
      message: "Status Updated",
      order: updatedStatus,
    });
  } catch (error) {
    next(error);
  }
}
