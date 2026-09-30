import express from "express";
import { getCommercialDashboard } from "../controllers/commercialDashboardController.js";

const router = express.Router();

router.get("/", getCommercialDashboard);

export default router;
