import express from "express";
import {
  addTenant,
  getAllTenants,
  getTenantById,
  updateTenant,
  deleteTenant,
} from "../controllers/tenantController.js";
import upload from "../middleware/upload.js";
import { getHouseById, updateHouse } from "../controllers/houseController.js";

const router = express.Router();

router.post(
  "/add",
  upload.fields([
    { name: "aadharFile", maxCount: 1 },
    { name: "panFile", maxCount: 1 },
    { name: "rationFile", maxCount: 1 },
    { name: "idFile", maxCount: 1 },
    { name: "photoFile", maxCount: 1 },
  ]),
  addTenant,
);

router.get("/all", getAllTenants);
router.get("/:id", getHouseById);
router.put("/:id", updateHouse);
router.delete("/:id", deleteTenant);

export default router;
