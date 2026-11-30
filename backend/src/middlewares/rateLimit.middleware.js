import rateLimit from "express-rate-limit";

// ✅ 1. Limiter for Login (Strict)
export const loginLimiter = rateLimit({
  windowMs: 2 * 60 * 1000, 
  max: 5, 
  message: {
    success: false,
    message: "Too many login attempts from this IP. Please try again after 15 minutes.",
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// ✅ 2. Limiter for Public Actions (Orders, Bookings, Messages)
// Allows 50 actions per 15 minutes. (Prevents spam bots from flooding your DB)

// export const publicActionLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000, 
//   max: 50, 
//   message: {
//     success: false,
//     message: "Too many requests. Please slow down and try again later.",
//   },
//   standardHeaders: true,
//   legacyHeaders: false,
// });

