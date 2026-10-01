import express from "express";
import { getHotelDashboard } from "../controllers/hotelDashboardController.js";

const router = express.Router();

router.get("/", getHotelDashboard);

export default router;
