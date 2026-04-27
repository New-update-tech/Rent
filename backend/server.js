import app from "./app.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/mongodb.js";
import { clerkMiddleware } from "@clerk/express";
import clerkWebhooks from "./controllers/clerkWebHooks.js";

app.use(cors()); //enable Cross Origin Resource Sharing for all routes

//middleware setup
app.use(express.json());
app.use(clerkMiddleware()); //clerk middleware for authentication
//API to listen clerk webhooks
app.use("/api/clerk", clerkWebhooks);

dotenv.config({ path: "backend/config/config.env" });
const port = process.env.PORT || 3000;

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
