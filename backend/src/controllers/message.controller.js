import { prisma } from "../config/db.js";

export async function createMessage(req, res, next) {
  try {
    const { name, phone, email, subject, message } = req.body;

    if (!name || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, Phone and Message are Required!",
      });
    }
    await prisma.contactMessage.create({
      data: {
        name,
        phone,
        email: email || null,
        subject: subject || null,
        message,
      },
    });
    return res.status(201).json({
      success: true,
      message: "Message sent Successfully.",
    });
  } catch (error) {
    next(error);
  }
}

export async function listMessage(req, res, next) {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    next(error);
  }
}
export async function updateMessageStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const existing = await prisma.contactMessage.findUnique({
      where: { id },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "This Message Not Found",
      });
    }
    const allowedStatus = ["READ", "UNREAD", "REPLIED"];
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Status",
      });
    } 
    await prisma.contactMessage.update({
      where: { id },
      data : {status},
    });
    return res.status(200).json({
      success: true,
      message: `Message Status Changed to ${status}`,
    });
  } catch (error) {
    next(error);
  }
}
