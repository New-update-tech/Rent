import express from "express";

import {
  getHousekeepingTasks,
  getHousekeepingTaskById,
  createHousekeepingTask,
  updateHousekeepingTask,
  deleteHousekeepingTask,
} from "../controllers/hotelHousekeepingController.js";

const router = express.Router();

router.get("/", getHousekeepingTasks);

router.get("/:id", getHousekeepingTaskById);

router.post("/", createHousekeepingTask);

router.put("/:id", updateHousekeepingTask);

router.delete("/:id", deleteHousekeepingTask);

export default router;
