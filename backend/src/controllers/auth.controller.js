// The actual login logic. This controller will contain two functions:
// 1) login — handles POST /api/auth/login.
// Reads { username, password } from the body. and find staff by username and compare the password , if correct  signs a JWT with the full payload and returns { success, token, staff }. if wrong return 404
// 2) me — handles GET /api/auth/me.
// Requires a valid token (protected by the auth middleware).

import bcrypt from "bcrypt";
import { prisma } from "../config/db.js";
import { signToken } from "../utils/jwt.js";

const cookieOptions = {
  httpOnly: true,
  secure: false, // true on HTTPS, false on localhost
  sameSite: "lax", // Prevents CSRF attacks (for production we will change lax to strict)
  path: "/",
};
// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }
    const staff = await prisma.staff.findUnique({
      where: { username },
    });
    if (!staff) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }
    const isMatch = await bcrypt.compare(password, staff.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }
    if (staff.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact an administrator.",
      });
    }
    // Build the JWT payload
    const payload = {
      id: staff.id,
      staffId: staff.staffId,
      name: staff.name,
      username: staff.username,
      role: staff.role,
      phone: staff.phone,
      email: staff.email,
    };
    const token = signToken(payload);

    // Create JWT cookie
    res.cookie("berekah_token", token, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      staff: {
        id: staff.id,
        staffId: staff.staffId,
        name: staff.name,
        username: staff.username,
        role: staff.role,
        phone: staff.phone,
        email: staff.email,
        status: staff.status,
      },
    });
  } catch (err) {
    next(err);
  }
}
// POST /api/auth/logout
export async function logout(req, res) {
  // ✅ Tell the browser to delete the cookie
  res.clearCookie("berekah_token", cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
}
// GET /api/auth/me
export async function me(req, res, next) {
  try {
    // auth middleware already verified the token and set req.staff.id
    const staff = await prisma.staff.findUnique({
      where: { id: req.staff.id },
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

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found.",
      });
    }

    res.json({
      success: true,
      staff,
    });
  } catch (err) {
    next(err);
  }
}
