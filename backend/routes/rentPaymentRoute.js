import express from "express";
import { getRentPayments } from "../controllers/rentPaymentController.js";
import { receivePayment } from "../controllers/rentPaymentController.js";

const router = express.Router();

// Get Rent Payment Dashboard
router.get("/", getRentPayments);
router.post("/receive", receivePayment);

export default router;
