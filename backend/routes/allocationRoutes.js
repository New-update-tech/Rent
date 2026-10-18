import express from "express";

import {
  addAllocation,
  getAllAllocations,
  getAllocationById,
  updateAllocation,
  vacateAllocation,
  deleteAllocation,
  markVacated,
  getByTenant,
  getHousesWithStatus,
  setHouseAllocationStatus,
} from "../controllers/allocationController.js";

const router = express.Router();

// BACKEND ROUTE (allocationRoutes.js)
router.get("/houses-status", getHousesWithStatus);

/* Create */
router.post("/add", addAllocation);

/* Read */
router.get("/all", getAllAllocations);
router.get("/:id", getAllocationById);
router.put("/vacate/:id", markVacated);
/* Update */
router.put("/:id", updateAllocation);

// /* Vacate */
// router.put("/vacate/:id", vacateAllocation);

/* Delete */

router.delete("/:id", deleteAllocation);

router.get("/tenant/:id", getByTenant);

router.patch("/house/:houseId/allocation-status", setHouseAllocationStatus);

export default router;
