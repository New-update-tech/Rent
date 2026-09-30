import express from "express";

import {
  getHotelRooms,
  getHotelRoomById,
  createHotelRoom,
  updateHotelRoom,
  deleteHotelRoom,
} from "../controllers/hotelRoomController.js";

const router = express.Router();

router.get("/", getHotelRooms);
router.get("/:id", getHotelRoomById);
router.post("/", createHotelRoom);
router.put("/:id", updateHotelRoom);
router.delete("/:id", deleteHotelRoom);

export default router;
