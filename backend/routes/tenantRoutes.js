import express from "express";
import {
  addTenant,
  getAllTenants,
  getTenantById,
  updateTenant,
  deleteTenant,
  getTenantList,
  getTenantSummary,
} from "../controllers/tenantController.js";

import upload from "../middleware/upload.js";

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

// ✅ NEW ROUTE for table
router.get("/list", getTenantList);
// Tenant Summary
router.get("/summary/:id", getTenantSummary);
router.get("/:id", getTenantById);

router.put(
  "/:id",
  upload.fields([
    { name: "aadharFile", maxCount: 1 },
    { name: "panFile", maxCount: 1 },
    { name: "rationFile", maxCount: 1 },
    { name: "idFile", maxCount: 1 },
    { name: "photoFile", maxCount: 1 },
  ]),
  updateTenant,
);

router.delete("/:id", deleteTenant);

export default router;
