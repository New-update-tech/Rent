import express from "express";
import { checkOutGuest } from "../controllers/hotelCheckOutController.js";

const router = express.Router();

router.post("/:guestId", checkOutGuest);

export default router;
