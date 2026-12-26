import express from "express";

import {
  createSendOff,
  getAllSendOffs,
  updateSendOff,
  deleteSendOff,
  settleSendOffRefund,
} from "../controllers/sendOffController.js";

const router = express.Router();

router.post("/create", createSendOff);

router.get("/all", getAllSendOffs);

router.put("/update/:id", updateSendOff);

router.patch("/settle/:id", settleSendOffRefund);
router.put("/settle/:id", settleSendOffRefund);

router.delete("/delete/:id", deleteSendOff);

export default router;
