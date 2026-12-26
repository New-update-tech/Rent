import Tenant from "../models/Tenant.js";
import Allocation from "../models/Allocation.js";
import House from "../models/House.js";
import { createNotification } from "../services/notificationService.js";
import { getAuth } from "@clerk/express";
import path from "path";

import cloudinary from "../config/cloudinary.js";
import fs from "fs/promises";

export const addTenant = async (req, res) => {
  let tempPhotoPath = null;
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please sign in again.",
      });
    }

    // Upload only the tenant photo to Cloudinary
    let photoUrl = "";

    const photoFile = req.files?.photoFile?.[0];
    console.log("PHOTO UPLOAD DEBUG:", {
      photoReceived: Boolean(photoFile),
      originalName: photoFile?.originalname,
      localFilename: photoFile?.filename,
      cloudinaryKeyPresent: Boolean(process.env.CLOUDINARY_API_KEY),
      cloudinarySecretPresent: Boolean(process.env.CLOUDINARY_API_SECRET),
    });

    if (photoFile) {
      tempPhotoPath = photoFile.path;

      const uploadedPhoto = await cloudinary.uploader.upload(tempPhotoPath, {
        folder: "rent-manager/tenant-photos",
        resource_type: "image",
      });

      photoUrl = uploadedPhoto.secure_url;

      console.log("CLOUDINARY UPLOAD SUCCESS:", {
        urlReceived: Boolean(photoUrl),
      });
    }

    const newTenant = new Tenant({
      userId,
      tenantName: req.body.tenantName,
      phone: req.body.phone,
      relativeNumber: req.body.relativeNumber,
      houseNumber: req.body.houseNumber,
      doorNumber: req.body.doorNumber || "",
      address: req.body.address || "",
      city: req.body.city,
      state: req.body.state,
      religion: req.body.religion,
      workingLocation: req.body.workingLocation,
      monthlyRent: req.body.monthlyRent || 0,
      advanceAmount: req.body.advanceAmount,
      totalMembers: req.body.totalMembers,
      joinDate: req.body.joinDate,
      nationality: req.body.nationality,
      maritalStatus: req.body.maritalStatus,

      aadharFile: req.files?.aadharFile?.[0]?.filename || "",
      panFile: req.files?.panFile?.[0]?.filename || "",
      rationFile: req.files?.rationFile?.[0]?.filename || "",
      idFile: req.files?.idFile?.[0]?.filename || "",
      photoFile: photoUrl,
    });
    console.log("PHOTO URL BEING SAVED:", newTenant.photoFile);
    await newTenant.save();

    try {
      await createNotification({
        userId,
        title: "New Tenant Added",
        message: `${newTenant.tenantName} has been added successfully.`,
        type: "Tenant",
        priority: "Low",
        tenantId: newTenant._id,
      });
    } catch (notificationError) {
      console.error("TENANT NOTIFICATION ERROR:", notificationError.message);
    }

    res.status(201).json({
      success: true,
      message: "Tenant Added Successfully",
      data: newTenant,
    });
    req.body;
    req.files;
  } catch (error) {
    console.error("🔥 ADD TENANT ERROR:", error);
    console.error("🔥 ERROR MESSAGE:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to add tenant",
    });
  } finally {
    if (tempPhotoPath) {
      try {
        await fs.unlink(tempPhotoPath);
      } catch (cleanupError) {
        if (cleanupError.code !== "ENOENT") {
          console.error("TEMP PHOTO CLEANUP ERROR:", cleanupError.message);
        }
      }
    }
  }
};

// =====================================================
// GET TENANT LIST
// =====================================================

export const getTenantList = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const tenants = await Tenant.aggregate([
      {
        $match: { userId },
      },
      {
        $lookup: {
          from: "allocations",
          let: { currentTenantId: "$_id" },
          pipeline: [
            {
              $match: {
                userId,
                $expr: {
                  $eq: ["$tenantId", "$$currentTenantId"],
                },
              },
            },
            {
              $sort: { createdAt: -1 },
            },
            {
              $limit: 1,
            },
            {
              $project: {
                totalMembers: 1,
                rentAmount: 1,
                status: 1,
                keyHandoverDate: 1,
                vacateDate: 1,
              },
            },
          ],
          as: "allocation",
        },
      },
      {
        $unwind: {
          path: "$allocation",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          totalMembers: "$allocation.totalMembers",
          rentAmount: "$allocation.rentAmount",
          allocationStatus: "$allocation.status",
          occupiedDate: {
            $ifNull: ["$occupiedDate", "$allocation.keyHandoverDate"],
          },
          vacatedDate: {
            $ifNull: ["$vacatedDate", "$allocation.vacateDate"],
          },
        },
      },
      {
        $project: {
          allocation: 0,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      data: tenants,
    });
  } catch (error) {
    console.error("GET TENANT LIST ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tenants.",
    });
  }
};

// =====================================================
// GET ALL TENANTS
// =====================================================

export const getAllTenants = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    console.log("AUTHORIZATION HEADER EXISTS:", !!req.headers.authorization);
    console.log("AUTH FUNCTION EXISTS:", typeof req.auth);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    console.log("📦 Connected database:", Tenant.db.name);
    console.log("📁 Tenant collection:", Tenant.collection.name);
    console.log("👤 Current Clerk user:", userId);

    const total = await Tenant.countDocuments({});
    const matching = await Tenant.countDocuments({ userId });

    console.log("📊 Total tenants in collection:", total);
    console.log("📊 Tenants matching current user:", matching);

    const tenants = await Tenant.find({ userId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      data: tenants,
    });
  } catch (error) {
    console.error("❌ getAllTenants error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tenants.",
    });
  }
};

// =====================================================
// GET SINGLE TENANT
// =====================================================
export const getTenantById = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const tenant = await Tenant.findOne({
      _id: req.params.id,
      userId,
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    res.status(200).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// UPDATE TENANT
// =====================================================

export const updateTenant = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please sign in again.",
      });
    }

    // Find only a tenant owned by the signed-in Clerk user.
    const tenant = await Tenant.findOne({
      _id: id,
      userId,
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    if (tenant.status === "Inactive / Vacated") {
      return res.status(403).json({
        success: false,
        message: "Vacated / inactive tenant records are view-only and cannot be edited.",
      });
    }

    // Update supplied text fields without replacing the whole document.
    // Never allow the request body to change ownership or directly set the photo URL.
    const allowedFields = [
      "tenantName",
      "phone",
      "relativeNumber",
      "houseNumber",
      "doorNumber",
      "address",
      "city",
      "state",
      "religion",
      "workingLocation",
      "monthlyRent",
      "advanceAmount",
      "totalMembers",
      "joinDate",
      "nationality",
      "maritalStatus",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        tenant[field] = req.body[field];
      }
    }
    // Handle photo update
    const photoFile = req.files?.photoFile?.[0];
    console.log("UPDATE TENANT PHOTO DEBUG:", {
      tenantId: id,
      hasFiles: Boolean(req.files),
      uploadedFields: Object.keys(req.files || {}),
      photoReceived: Boolean(photoFile),
      originalName: photoFile?.originalname,
      mimeType: photoFile?.mimetype,
      size: photoFile?.size,
      path: photoFile?.path,
      previousPhotoUrl: tenant.photoFile,
    });
    if (photoFile) {
      console.log("PHOTO RECEIVED:", {
        originalname: photoFile.originalname,
        mimetype: photoFile.mimetype,
        size: photoFile.size,
        path: photoFile.path,
      });

      const uploadedPhoto = await cloudinary.uploader.upload(photoFile.path, {
        folder: "rent-manager/tenant-photos",
        resource_type: "image",
        format: "jpg",
      });

      console.log("CLOUDINARY PHOTO DEBUG:", {
        url: uploadedPhoto.secure_url,
        publicId: uploadedPhoto.public_id,
        format: uploadedPhoto.format,
        bytes: uploadedPhoto.bytes,
      });

      tenant.photoFile = uploadedPhoto.secure_url;
    }

    // Handle optional document replacements
    for (const docField of ["aadharFile", "panFile", "rationFile", "idFile"]) {
      const docFile = req.files?.[docField]?.[0];
      if (docFile?.filename) {
        tenant[docField] = docFile.filename;
      }
    }

    await tenant.save();

    return res.status(200).json({
      success: true,
      message: "Tenant updated successfully",
      data: tenant,
    });
  } catch (error) {
    console.error("UPDATE TENANT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update tenant",
    });
  }
};

// =====================================================
// DELETE TENANT
// =====================================================
export const deleteTenant = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const deletedTenant = await Tenant.findOneAndDelete({
      _id: req.params.id,
      userId,
    });

    if (!deletedTenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Tenant deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// GET COMPLETE TENANT SUMMARY
// =====================================================
export const getTenantSummary = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    // Get only the logged-in user's tenant
    const tenant = await Tenant.findOne({
      _id: id,
      userId,
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Get allocation belonging to this tenant
    const allocation = await Allocation.findOne({
      tenantId: tenant._id,
      userId,
    })
      .sort({ createdAt: -1 })
      .populate({
        path: "houseId",
        match: { userId },
      });
    res.status(200).json({
      success: true,
      data: {
        tenant,
        allocation,
        house: allocation?.houseId || null,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
