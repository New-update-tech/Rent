import express from "express";
import { checkInGuest } from "../controllers/hotelCheckInController.js";

const router = express.Router();

router.post("/", checkInGuest);

export default router;
