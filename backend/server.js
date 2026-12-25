import app from "./app.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/mongodb.js";
import { clerkMiddleware } from "@clerk/express";
import clerkWebhooks from "./controllers/clerkWebHooks.js";

import tenantRoutes from "./routes/tenantRoutes.js";
import houseRoutes from "./routes/houseRoutes.js";
import allocationRoutes from "./routes/allocationRoutes.js";
import sendOffRoutes from "./routes/sendOffRoutes.js";
import refundRoutes from "./routes/refundRoutes.js";
import agreementRoutes from "./routes/agreementRoutes.js";
import rentPaymentRoute from "./routes/rentPaymentRoute.js";
import paymentHistoryRoute from "./routes/paymentHistoryRoute.js";
import "./cron/rentGenerator.js";
import "./cron/overdueReminder.js";
import testRoutes from "./routes/testRoutes.js";
import notificationRoute from "./routes/notificationRoute.js";
import commercialPropertyRouter from "./routes/commercialPropertyRoute.js";
import businessTenantRoute from "./routes/businessTenantRoute.js";
import commercialRentPaymentRouter from "./routes/commercialRentPaymentRoute.js";
import commercialDashboardRoutes from "./routes/commercialDashboardRoutes.js";
import commercialLeaseRoute from "./routes/commercialLeaseRoute.js";
import commercialKYCRoute from "./routes/commercialKYCRoute.js";
import commercialReportRoute from "./routes/commercialReportRoute.js";
import commercialMaintenanceRoute from "./routes/commercialMaintenanceRoute.js";
import hotelGuestRoutes from "./routes/hotelGuestRoutes.js";
import hotelRoomRoutes from "./routes/hotelRoomRoutes.js";
import hotelBillingRoutes from "./routes/hotelBillingRoutes.js";
import hotelHousekeepingRoutes from "./routes/hotelHousekeepingRoutes.js";
import hotelDashboardRoutes from "./routes/hotelDashboardRoutes.js";
import hotelCheckInRoutes from "./routes/hotelCheckInRoutes.js";
import hotelCheckOutRoutes from "./routes/hotelCheckOutRoutes.js";
import hotelPaymentRoute from "./routes/hotelPaymentRoute.js";
import path from "path";

dotenv.config({ path: "backend/config/config.env" });

const port = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
app.use(clerkMiddleware()); //clerk middleware for authentication
app.get("/api/auth-test", (req, res) => {
  try {
    const auth = req.auth();

    console.log("AUTH TEST:", {
      hasAuthorization: !!req.headers.authorization,
      userId: auth?.userId ?? null,
      sessionId: auth?.sessionId ?? null,
    });

    res.json({
      success: true,
      hasAuthorization: !!req.headers.authorization,
      authenticated: !!auth?.userId,
      userId: auth?.userId ?? null,
    });
  } catch (error) {
    console.error("AUTH TEST ERROR:", error.message);

    res.status(500).json({
      success: false,
      message: "Authentication diagnostic failed",
    });
  }
});

app.use((req, res, next) => {
  console.log("🔥 REQUEST:", req.method, req.originalUrl);

  try {
    const auth = req.auth();
    console.log("🔥 CLERK USER ID:", auth?.userId ?? null);
  } catch (error) {
    console.log("🔥 AUTH ERROR:", error.message);
  }

  next();
});

app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "backend", "uploads")),
);

app.use("/api/clerk", clerkWebhooks);
app.use("/api/tenant", tenantRoutes);
app.use("/api/house", houseRoutes);
app.use("/api/allocation", allocationRoutes);
app.use("/api/sendoff", sendOffRoutes);
app.use("/api/refund", refundRoutes);
app.use("/api/agreement", agreementRoutes);

app.use("/uploads", express.static("backend/uploads"));
app.use("/api/rent-payment", rentPaymentRoute);
app.use("/api/payment-history", paymentHistoryRoute);
app.use("/api/test", testRoutes);
app.use("/api/notifications", notificationRoute);
app.use("/api/commercial-property", commercialPropertyRouter);
app.use("/api/business-tenant", businessTenantRoute);
app.use("/api/commercial-rent-payment", commercialRentPaymentRouter);
app.use("/api/commercial-dashboard", commercialDashboardRoutes);

app.use("/api/commercial-lease", commercialLeaseRoute);
app.use("/api/commercial-kyc", commercialKYCRoute);
app.use("/api/commercial-report", commercialReportRoute);
app.use("/api/commercial-maintenance", commercialMaintenanceRoute);
app.use("/api/hotel/rooms", hotelRoomRoutes);
app.use("/api/hotel/guests", hotelGuestRoutes);
app.use("/api/hotel/rooms", hotelRoomRoutes);
app.use("/api/hotel/billing", hotelBillingRoutes);
app.use("/api/hotel/housekeeping", hotelHousekeepingRoutes);
app.use("/api/hotel/dashboard", hotelDashboardRoutes);
app.use("/api/hotel/check-in", hotelCheckInRoutes);
app.use("/api/hotel/check-out", hotelCheckOutRoutes);
app.use("/api/hotel/payment", hotelPaymentRoute);

await connectDB(); //connect to mongodb before starting the server

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "My rent app is running",
  });
});
app.listen(port, () => {
  console.log(`Hi! server runninggg on http://localhost:${port}`);
});
