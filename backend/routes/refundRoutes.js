import express from "express";
import { createRefund, getAllRefunds } from "../controllers/refundController.js";

const router = express.Router();

router.post("/create", createRefund);
router.get("/all", getAllRefunds);

export default router;
