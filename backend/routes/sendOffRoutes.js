import express from "express";

import {
  createSendOff,
  getAllSendOffs,
  deleteSendOff,
} from "../controllers/sendOffController.js";

const router = express.Router();

router.post("/create", createSendOff);

router.get("/all", getAllSendOffs);

router.delete("/delete/:id", deleteSendOff);

export default router;
