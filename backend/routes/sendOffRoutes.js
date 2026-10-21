import express from "express";

import {
  createSendOff,
  getAllSendOffs,
  updateSendOff,
  deleteSendOff,
} from "../controllers/sendOffController.js";

const router = express.Router();

router.post("/create", createSendOff);

router.get("/all", getAllSendOffs);

router.put("/update/:id", updateSendOff);

router.delete("/delete/:id", deleteSendOff);

export default router;
