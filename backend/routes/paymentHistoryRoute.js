import express from "express";
import { getPaymentHistory } from "../controllers/paymentHistoryController.js";

const router = express.Router();

router.get("/", getPaymentHistory);

export default router;
