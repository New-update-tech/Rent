import express from "express";

const router = express.Router();
import {
  getCommercialRentPayments,
  getCommercialPaymentById,
  receiveCommercialRent,
  receiveCommercialPayment,
  deleteCommercialPayment,
  generateMonthlyCommercialRent,
  getCommercialPaymentHistory,
} from "../controllers/commercialRentPaymentController.js";

const commercialRentPaymentRouter = express.Router();

// Get all payments
commercialRentPaymentRouter.get("/", getCommercialRentPayments);

// Get payment by id
commercialRentPaymentRouter.get("/:id", getCommercialPaymentById);

// Receive payment
commercialRentPaymentRouter.post("/receive", receiveCommercialRent);

// Delete payment
commercialRentPaymentRouter.delete("/:id", deleteCommercialPayment);

commercialRentPaymentRouter.post("/generate", generateMonthlyCommercialRent);

commercialRentPaymentRouter.put("/receive/:id", receiveCommercialPayment);

commercialRentPaymentRouter.get("/history/:id", getCommercialPaymentHistory);
export default commercialRentPaymentRouter;
