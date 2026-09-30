import express from "express";

import {
  addMaintenance,
  getAllMaintenance,
  getMaintenanceById,
  updateMaintenance,
  deleteMaintenance,
} from "../controllers/commercialMaintenanceController.js";

const router = express.Router();

router.post("/add", addMaintenance);

router.get("/all", getAllMaintenance);

router.get("/:id", getMaintenanceById);

router.put("/update/:id", updateMaintenance);

router.delete("/delete/:id", deleteMaintenance);

export default router;
