# Berekah Hotel Management System

A complete, custom-built full-stack ERP and E-commerce system designed for Berekah Hotel. This project demonstrates independent full-stack development, secure authentication, and complex relational database design.

## 🚀 Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3, Bootstrap 5
- **Security:** JWT (HttpOnly Cookies), bcrypt, Zod (Validation), Express-Rate-Limit
- **Automation:** Node-Cron

## ✨ Key Features

- **Role-Based Access Control (RBAC):** Distinct dashboards for Admin, Chef, and Receptionist.
- **E-Commerce:** Dynamic food menu, cart management, and secure checkout.
- **Booking Engine:** Room and Venue reservations with intelligent date-overlap prevention.
- **Automated Cron Jobs:** Automatically cancels unpaid bookings after 2 hours and checks out guests past their stay.
- **Reporting & Analytics:** Live revenue and booking reports.

## ⚙️ Installation & Local Setup

1. Clone the repository.
2. Navigate to the `backend` folder and run `npm install`.
3. Set up your `.env` file with `DATABASE_URL` and `JWT_SECRET`.
4. Run `npx prisma migrate dev` to set up the database.
5. Run `npm run dev` to start the backend.
6. Serve the `frontend` folder using Live Server or any static host.
