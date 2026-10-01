import express from "express";

import {
  getHotelGuests,
  getHotelGuestById,
  createHotelGuest,
  updateHotelGuest,
  deleteHotelGuest,
} from "../controllers/hotelGuestController.js";

const router = express.Router();

router.get("/", getHotelGuests);
router.get("/:id", getHotelGuestById);
router.post("/", createHotelGuest);
router.put("/:id", updateHotelGuest);
router.delete("/:id", deleteHotelGuest);

export default router;
