import express from "express";
import { updateHotelPayment } from "../controllers/hotelPaymentController.js";

const router = express.Router();

router.put("/:id", updateHotelPayment);

export default router;
