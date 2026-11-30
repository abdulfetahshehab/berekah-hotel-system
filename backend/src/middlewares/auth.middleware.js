// Its like  gatekeeper middleware. When a route is protected, this middleware runs before the route handler and:
// Reads the Authorization header from the request.
// Extracts the JWT token.
// Verifies the token using verifyToken().
// Attaches the decoded payload to req.staff so the route handler knows who is calling.
// If anything is wrong (missing header, invalid token, expired), responds with 401 Unauthorized and stops.

import { verifyToken } from "../utils/jwt.js";
import { prisma } from "../config/db.js";

// 1) Protect — requires a valid JWT
export const tokenBlacklist = new Set();

export async function auth(req, res, next) {
  try {
    let token = req.cookies.berekah_token;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. No token provided.",
      });
    }
    if (tokenBlacklist.has(token)) {
      return res.status(401).json({ success: false, message: "Session expired. Please log in again." });
    }
    const decoded = verifyToken(token); // returns the payload parts from the token
    const staff = await prisma.staff.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        status: true,
      },
    });
    if (!staff || staff.status !== "ACTIVE") {
      return res.status(401).json({ success: false, message: "Not authorized." });
    }
    
    req.staff = staff;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Invalid or expired token.",
    });
  }
}

// 2) Restrict — allow only certain roles
export function permission(...roles) {
  return (req, res, next) => {
    if (!req.staff) {
      return res.status(401).json({
        success: false,
        message: "Not authorized.",
      });
    }
    if (!roles.includes(req.staff.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action.",
      });
    }
    next();
  };
}
