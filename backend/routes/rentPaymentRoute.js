import express from "express";
import {
  getRentPayments,
  getMonthlyRentSummary,
  receivePayment,
} from "../controllers/rentPaymentController.js";

const router = express.Router();

// Get Rent Payment Dashboard
router.get("/", getRentPayments);
router.get("/summary", getMonthlyRentSummary);
router.post("/receive", receivePayment);

export default router;
