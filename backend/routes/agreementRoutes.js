import express from "express";
import upload from "../middleware/upload.js";
import {
  getAllAgreements,
  saveAgreement,
  uploadSignedAgreement,
} from "../controllers/agreementController.js";

const router = express.Router();

router.get("/all", getAllAgreements);
router.post("/save", saveAgreement);
router.post("/upload-signed", upload.single("signedFile"), uploadSignedAgreement);
router.post(
  "/:id/signed-document",
  upload.single("signedFile"),
  uploadSignedAgreement,
);

export default router;
