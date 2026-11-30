import { prisma } from "../config/db.js";
import bcrypt from "bcrypt";

export async function staffCodeGenerator(params) {
  const count = await prisma.staff.count();
  return `STF-${String(count + 1).padStart(3, "0")}`;
}
export async function createStaff(req, res, next) {
  try {
    const { name, username, password, role, phone, email, status } = req.body;

    const exist = await prisma.staff.findUnique({
      where: { username },
    });
    if (exist) {
      return res.status(400).json({
        success: false,
        message: "Staff with this username already Exist!",
      });
    }

    const staff = await prisma.staff.create({
      data: {
        staffId: await staffCodeGenerator(),
        name,
        username,
        password: await bcrypt.hash(password, 10),
        role: role.toUpperCase(),
        phone,
        email: email || null,
        status: status ? status.toUpperCase() : "ACTIVE",
      },
      select: {
        id: true,
        staffId: true,
        name: true,
        username: true,
        role: true,
        phone: true,
        email: true,
        status: true,
      },
    });
    res.status(201).json({
      success: true,
      message: "New Staff Created.",
      staff,
    });
  } catch (error) {
    next(error);
  }
}
export async function listStaff(req, res, next) {
  try {
    const staffs = await prisma.staff.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        staffId: true,
        name: true,
        username: true,
        role: true,
        phone: true,
        email: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    res.status(200).json({
      success: true,
      staffs,
    });
  } catch (error) {
    next(error);
  }
}
export async function updateStaff(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { name, password, role, phone, email, status } = req.body;
    const exist = await prisma.staff.findFirst({
      where: { id },
    });
    if (!exist) {
      return res.status(404).json({
        success: false,
        message: "Staff not Found",
      });
    }
    const data = {};
    
    if (name !== undefined) data.name = name;
    if (role !== undefined) data.role = role.toUpperCase();
    if (phone !== undefined) data.phone = phone;
    if (email !== undefined) data.email = email || null;
    if (status !== undefined) data.status = status.toUpperCase();

    if (password) {
      data.password = await bcrypt.hash(password, 10);
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: "No fields to update." });
    }

    const staff = await prisma.staff.update({
      where: { id },
      data,
      select: {
        id: true,
        staffId: true,
        name: true,
        username: true,
        role: true,
        phone: true,
        email: true,
        status: true,
      },
    });
    res.status(200).json({
      success: true,
      message: "Staff Updated.",
      staff,
    });
  } catch (error) {
    next(error);
  }
}
export async function updateStaffStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const newStatus = req.body.status?.toUpperCase();
    const staff = await prisma.staff.findFirst({
      where: { id },
    });
    const allowedStatus = ["ACTIVE", "INACTIVE"];
    if (!allowedStatus.includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Status !",
      });
    }
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff Not Found!",
      });
    }
    const deleted = await prisma.staff.update({
      where: { id },
      data: { status: newStatus },
    });
    res.status(200).json({
      success: true,
      message: `Staff Status changed to ${newStatus}.`,
    });
  } catch (error) {
    next(error);
  }
}
