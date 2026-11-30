import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import foodRoutes from "./routes/food.routes.js";
import orderRoutes from "./routes/order.routes.js";
import roomRoutes from "./routes/room.routes.js";
import roomBookingRoutes from "./routes/roomBooking.routes.js";
import paymentMethodRoutes from "./routes/paymentMethod.routes.js";
import venueRoutes from "./routes/venue.routes.js";
import venueBookingRoutes from "./routes/venueBooking.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import staffRoutes from "./routes/staff.routes.js";
import reportRoutes from "./routes/report.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import messageRoutes from "./routes/message.routes.js";
import { notFound, errorHandler } from "./middlewares/middleware.js";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create the Express app
const app = express();

// ---------- Global middlewares ----------
// app.use(cors()); // Allow cross-origin requests

app.use(cors({
  origin: true, // Allows the current domain
  credentials: true,
}));

app.use(cookieParser());
app.use(express.json({ limit: "10mb" })); //Parse incoming JSON bodies. 10mb limit is needed for base64-encoded images.
app.use(express.urlencoded({ extended: true, limit: "10mb" })); //Parse URL-encoded form bodies.
// ✅ Serve the frontend files
app.use(express.static(path.join(__dirname, "../frontend")));
// ✅ Health check for EthioDeploy
app.get("/healthz", (req, res) => {
  res.status(200).send("ok");
});
// ---------- API routes ----------
// Every new route group gets mounted here with one line.
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/room-bookings", roomBookingRoutes);
app.use("/api/payment-methods", paymentMethodRoutes);
app.use("/api/venues", venueRoutes);
app.use("/api/venue-bookings", venueBookingRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/message", messageRoutes);

// ---------- 404 + error handling (must be last) ----------

// ✅ Force the root route to serve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});
app.use(notFound);
app.use(errorHandler);

export default app;
