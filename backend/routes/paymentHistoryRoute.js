import express from "express";
import {
  getPaymentHistory,
  getMonthlyPaymentStatus,
} from "../controllers/paymentHistoryController.js";

const router = express.Router();

router.get("/", getPaymentHistory);
router.get("/monthly-status", getMonthlyPaymentStatus);

export default router;
