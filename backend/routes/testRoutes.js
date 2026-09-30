import express from "express";
import { runRentGenerator, runOverdue } from "../controllers/testController.js";

const router = express.Router();

router.get("/run-rent-generator", runRentGenerator);

router.get("/run-overdue", runOverdue);

export default router;
