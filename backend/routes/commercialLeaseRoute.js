import express from "express";

import {
  createLease,
  getLeases,
  getLeaseById,
  updateLease,
  deleteLease,
  renewLease,
} from "../controllers/commercialLeaseController.js";

const commercialLeaseRoute = express.Router();

// Create Lease
commercialLeaseRoute.post("/add", createLease);

// Get All Leases
commercialLeaseRoute.get("/all", getLeases);

// Get Single Lease
commercialLeaseRoute.get("/:id", getLeaseById);

// Update Lease
commercialLeaseRoute.put("/update/:id", updateLease);

// Delete Lease
commercialLeaseRoute.delete("/delete/:id", deleteLease);

commercialLeaseRoute.put("/renew/:id", renewLease);

export default commercialLeaseRoute;
