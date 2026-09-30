import express from "express";

import {
  getAllKYC,
  getKYCById,
  verifyKYC,
  rejectKYC,
} from "../controllers/commercialKYCController.js";

const router = express.Router();

router.get("/all", getAllKYC);

router.get("/:id", getKYCById);

router.put("/verify/:id", verifyKYC);

router.put("/reject/:id", rejectKYC);

export default router;
