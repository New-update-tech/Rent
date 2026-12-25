import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import Agreement from "../models/Agreement.js";
import cloudinary from "../config/cloudinary.js";
import { getAuth } from "@clerk/express";

const ALLOWED_EXTENSIONS = new Set([".pdf", ".jpg", ".jpeg", ".png"]);
const ALLOWED_MIMETYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);

const isAllowedFile = (file) => {
  if (!file) return false;
  const ext = path.extname(file.originalname || "").toLowerCase();
  return ALLOWED_EXTENSIONS.has(ext) || ALLOWED_MIMETYPES.has(file.mimetype);
};

export const getAllAgreements = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const agreements = await Agreement.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: agreements,
    });
  } catch (error) {
    console.error("Get Agreements Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch agreements",
    });
  }
};

export const saveAgreement = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const {
      agreementId,
      template = "Residential",
      tenantId = null,
      tenantName = "",
      houseId = null,
      houseNumber = "",
      agreementDate = null,
      endDate = null,
      periodMonths = 11,
      rentAmount = 0,
      advanceAmount = 0,
    } = req.body;

    const payload = {
      userId,
      template: template === "PG" ? "PG" : "Residential",
      tenantId: tenantId && mongoose.isValidObjectId(tenantId) ? tenantId : null,
      tenantName: String(tenantName || "").trim(),
      houseId: houseId && mongoose.isValidObjectId(houseId) ? houseId : null,
      houseNumber: String(houseNumber || "").trim(),
      agreementDate: agreementDate ? new Date(agreementDate) : new Date(),
      endDate: endDate ? new Date(endDate) : null,
      periodMonths: Number(periodMonths) || 11,
      rentAmount: Number(rentAmount) || 0,
      advanceAmount: Number(advanceAmount) || 0,
    };

    let agreement;
    if (agreementId && mongoose.isValidObjectId(agreementId)) {
      agreement = await Agreement.findOneAndUpdate(
        { _id: agreementId, userId },
        { $set: payload },
        { new: true, runValidators: true },
      );
    } else {
      agreement = await Agreement.create({
        ...payload,
        agreementStatus: "Draft",
      });
    }

    if (!agreement) {
      return res.status(404).json({
        success: false,
        message: "Agreement not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Agreement saved",
      data: agreement,
    });
  } catch (error) {
    console.error("Save Agreement Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to save agreement",
    });
  }
};

export const uploadSignedAgreement = async (req, res) => {
  let uploadedToCloud = false;
  const file = req.file;

  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "Please select a signed agreement file (.pdf, .jpg, .jpeg, .png).",
      });
    }

    if (!isAllowedFile(file)) {
      await fs.unlink(file.path).catch(() => {});
      return res.status(400).json({
        success: false,
        message: "Only .pdf, .jpg, .jpeg, and .png files are allowed.",
      });
    }

    let signedDocumentUrl = `/uploads/${file.filename}`;
    if (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      try {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: "rent-manager/agreements",
          resource_type: "auto",
        });
        signedDocumentUrl = result.secure_url;
        uploadedToCloud = true;
      } catch (cloudError) {
        console.error(
          "Cloudinary agreement upload failed, falling back to local /uploads:",
          cloudError.message,
        );
      }
    }

    const targetId = req.params.id || req.body.agreementId;
    const now = new Date();
    const docFields = {
      signedDocumentUrl,
      signedDocumentName: file.originalname || file.filename,
      signedUploadedAt: now,
      agreementStatus: "Signed",
    };

    let agreement = null;

    if (targetId && mongoose.isValidObjectId(targetId)) {
      agreement = await Agreement.findOneAndUpdate(
        { _id: targetId, userId },
        { $set: docFields },
        { new: true, runValidators: true },
      );

      if (!agreement) {
        return res.status(404).json({
          success: false,
          message: "Agreement not found",
        });
      }
    } else {
      const {
        template = "Residential",
        tenantId = null,
        tenantName = "",
        houseId = null,
        houseNumber = "",
        agreementDate = null,
        endDate = null,
        periodMonths = 11,
        rentAmount = 0,
        advanceAmount = 0,
      } = req.body;

      agreement = await Agreement.create({
        userId,
        template: template === "PG" ? "PG" : "Residential",
        tenantId:
          tenantId && mongoose.isValidObjectId(tenantId) ? tenantId : null,
        tenantName: String(tenantName || "").trim(),
        houseId: houseId && mongoose.isValidObjectId(houseId) ? houseId : null,
        houseNumber: String(houseNumber || "").trim(),
        agreementDate: agreementDate ? new Date(agreementDate) : new Date(),
        endDate: endDate ? new Date(endDate) : null,
        periodMonths: Number(periodMonths) || 11,
        rentAmount: Number(rentAmount) || 0,
        advanceAmount: Number(advanceAmount) || 0,
        ...docFields,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Signed agreement uploaded successfully",
      data: agreement,
    });
  } catch (error) {
    console.error("Upload Signed Agreement Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to upload signed agreement",
    });
  } finally {
    if (uploadedToCloud && file?.path) {
      await fs.unlink(file.path).catch(() => {});
    }
  }
};
