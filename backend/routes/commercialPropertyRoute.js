import express from "express";
import upload from "../middleware/upload.js";

import {
  addCommercialProperty,
  getCommercialProperties,
  getCommercialProperty,
  updateCommercialProperty,
  deleteCommercialProperty,
} from "../controllers/commercialPropertyController.js";

const commercialPropertyRouter = express.Router();

commercialPropertyRouter.post(
  "/add",
  upload.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "galleryImages", maxCount: 10 },
    { name: "ownershipDocument", maxCount: 1 },
    { name: "floorPlan", maxCount: 1 },
    { name: "approvalDocument", maxCount: 1 },
  ]),
  addCommercialProperty,
);

commercialPropertyRouter.get("/all", getCommercialProperties);

commercialPropertyRouter.get("/:id", getCommercialProperty);

commercialPropertyRouter.put("/update/:id", updateCommercialProperty);

commercialPropertyRouter.delete("/delete/:id", deleteCommercialProperty);

export default commercialPropertyRouter;
