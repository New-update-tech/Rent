import express from "express";
import { getCommercialDashboard } from "../controllers/commercialReportController.js";

const router = express.Router();

router.get("/dashboard", getCommercialDashboard);

export default router;
