// src/server.js

import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/db.js";
import startCronJobs from "./utils/cronjobs.js";

async function start() {
  try {
    await prisma.$connect();
    console.log("✅ Database connected");
    startCronJobs();

    const port = process.env.PORT || 5000;
    const server = app.listen(port, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${port}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

start();
