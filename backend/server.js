import app from "./app.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/mongodb.js";
import { clerkMiddleware } from "@clerk/express";
import clerkWebhooks from "./controllers/clerkWebHooks.js";

import tenantRoutes from "./routes/tenantRoutes.js";
import houseRoutes from "./routes/houseRoutes.js";

dotenv.config({ path: "backend/config/config.env" });
const port = process.env.PORT || 3000;

app.use(cors());
//middleware setup
app.use(express.json());
app.use(clerkMiddleware()); //clerk middleware for authentication
//API to listen clerk webhooks
app.use("/api/clerk", clerkWebhooks);
app.use("/api/tenant", tenantRoutes);
app.use("/api/house", houseRoutes);

app.use("/uploads", express.static("backend/uploads"));

await connectDB(); //connect to mongodb before starting the server

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "My rent app is running",
  });
});
app.listen(port, () => {
  console.log(`Hi! server runninggg on http://localhost:${port}`);
  console.log(process.env.MONGODB_URI);
});
