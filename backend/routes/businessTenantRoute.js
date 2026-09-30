import express from "express";
import upload from "../middleware/upload.js";
import {
  addBusinessTenant,
  getBusinessTenants,
  getBusinessTenantById,
  updateBusinessTenant,
  deleteBusinessTenant,
  renewLease,
  getLeaseHistory,
} from "../controllers/businessTenantController.js";
const router = express.Router();

router.post(
  "/add",
  upload.fields([
    { name: "gstCertificate", maxCount: 1 },
    { name: "panDocument", maxCount: 1 },
    { name: "incorporationCertificate", maxCount: 1 },
    { name: "tradeLicense", maxCount: 1 },
    { name: "companyLogo", maxCount: 1 },
    { name: "idProofDocument", maxCount: 1 },
  ]),
  addBusinessTenant,
);
router.get("/all", getBusinessTenants);

router.put("/update/:id", updateBusinessTenant);

router.delete("/delete/:id", deleteBusinessTenant);
router.put("/renew/:id", renewLease);
router.get("/:id/lease-history", getLeaseHistory);

export default router;
