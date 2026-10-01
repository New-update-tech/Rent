import express from "express";

import {
  getHotelBillings,
  getHotelBillingById,
  createHotelBilling,
  updateHotelBilling,
  deleteHotelBilling,
} from "../controllers/hotelBillingController.js";

const router = express.Router();

router.get("/", getHotelBillings);
router.get("/:id", getHotelBillingById);
router.post("/", createHotelBilling);
router.put("/:id", updateHotelBilling);
router.delete("/:id", deleteHotelBilling);

export default router;
