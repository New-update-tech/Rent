import express from "express";
import { createRefund } from "../controllers/refundController.js";

const router = express.Router();

router.post("/create", createRefund);

export default router;
