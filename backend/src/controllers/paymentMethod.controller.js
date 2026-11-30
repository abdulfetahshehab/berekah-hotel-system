import { prisma } from "../config/db.js";

export async function listPaymentMethods(req, res, next) {
  try {
    const isAdmin = !!req.headers.authorization;
    const methods = await prisma.paymentMethod.findMany({
      where: isAdmin ? {} : { status: "ACTIVE" },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        code: true,
        label: true,
        accountNumber: true,
        description: true,
        icon: true,
        status : true,
      },
    });
    res.status(200).json({ success: true, methods });
  } catch (error) {
    next(error);
  }
}

export async function createPaymentMethod(req, res, next) {
  try {
    const { code, label, accountNumber } = req.body;
    if (!code || !label || !accountNumber) {
      return res.status(400).json({
        success: false,
        message: "Code, Label, and Account are required.",
      });
    }
    const method = await prisma.paymentMethod.create({
      data: { code: code.toUpperCase(), label, accountNumber },
    });
    res.status(201).json({ success: true, message: "Method added.", method });
  } catch (error) {
    next(error);
  }
}

export async function updatePaymentMethodStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body; 
    
    if (!["ACTIVE", "INACTIVE"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status." });
    }

    await prisma.paymentMethod.update({ 
      where: { id }, 
      data: { status } 
    });
    
    res.status(200).json({ success: true, message: `Status changed to ${status}.` });
  } catch (error) {
    next(error);
  }
}
export async function listAllPaymentMethods(req, res, next) {
  try {
    const methods = await prisma.paymentMethod.findMany({
      orderBy: { sortOrder: "asc" },
      // No 'where' clause here, so it returns everything
    });

    res.status(200).json({ success: true, methods });
  } catch (error) {
    next(error);
  }
}