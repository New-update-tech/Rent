import mongoose from "mongoose";
import SendOff from "../models/SendOff.js";
import Tenant from "../models/Tenant.js";

const editableFields = [
  "tenantName",
  "houseNumber",
  "houseLocation",
  "handoverDate",
  "expensePaidBy",
  "advance",
  "rentBalance",
  "drainage",
  "expenseNote",
  "tenantPayable",
  "tenantCollectible",
  "status",
];

const getUserId = (req) => req.auth?.()?.userId;

const getOwnedRecordFilter = async (userId) => {
  // Tenants owned by this Clerk user
  const tenantIds = await Tenant.find({ userId }).distinct("_id");

  return {
    $or: [
      { userId },
      {
        userId: { $exists: false },
        tenantId: { $in: tenantIds },
      },
    ],
  };
};

// CREATE
export const createSendOff = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const payload = { ...req.body };
    delete payload.userId;

    // Verify tenant ownership when a tenant is linked.
    if (payload.tenantId) {
      if (!mongoose.isValidObjectId(payload.tenantId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid tenant ID",
        });
      }

      const tenant = await Tenant.findOne({
        _id: payload.tenantId,
        userId,
      });

      if (!tenant) {
        return res.status(403).json({
          success: false,
          message: "You cannot create a record for this tenant",
        });
      }
    }

    const sendoff = await SendOff.create({
      ...payload,
      userId,
    });

    return res.status(201).json({
      success: true,
      data: sendoff,
    });
  } catch (error) {
    console.error("Create SendOff Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL RECORDS OWNED BY THE SIGNED-IN USER

export const getAllSendOffs = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const tenantIds = await Tenant.find({ userId }).distinct("_id");

    const totalRecords = await SendOff.countDocuments({});
    const recordsWithUserId = await SendOff.countDocuments({
      userId,
    });

    const legacyRecords = await SendOff.find({
      $or: [{ userId: { $exists: false } }, { userId: null }, { userId: "" }],
    })
      .select("_id tenantId tenantName houseNumber houseLocation userId")
      .lean();

    const linkedLegacyRecords = await SendOff.countDocuments({
      $or: [{ userId: { $exists: false } }, { userId: null }, { userId: "" }],
      tenantId: { $in: tenantIds },
    });

    console.log("SENDOFF OWNERSHIP DEBUG:", {
      totalRecords,
      recordsWithUserId,
      ownedTenantCount: tenantIds.length,
      legacyRecordsCount: legacyRecords.length,
      linkedLegacyRecords,
      legacyRecords,
    });

    const ownershipFilter = await getOwnedRecordFilter(userId);

    const sendoffs = await SendOff.find(ownershipFilter)
      .sort({ createdAt: -1 })
      .lean();

    console.log("VISIBLE SENDOFF RECORDS:", sendoffs.length);

    return res.status(200).json({
      success: true,
      data: sendoffs,
    });
  } catch (error) {
    console.error("Get SendOffs Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE
export const updateSendOff = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid maintenance record ID",
      });
    }

    const updates = {};

    for (const field of editableFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No editable fields provided",
      });
    }

    if (
      updates.handoverDate !== undefined &&
      updates.handoverDate !== "" &&
      Number.isNaN(Date.parse(updates.handoverDate))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date",
      });
    }

    for (const field of [
      "advance",
      "rentBalance",
      "drainage",
      "tenantPayable",
      "tenantCollectible",
    ]) {
      if (updates[field] !== undefined && updates[field] !== "") {
        const numberValue = Number(updates[field]);

        if (!Number.isFinite(numberValue)) {
          return res.status(400).json({
            success: false,
            message: `${field} must be a valid number`,
          });
        }

        updates[field] = numberValue;
      } else if (updates[field] === "") {
        updates[field] = null;
      }
    }

    if (updates.handoverDate === "") {
      updates.handoverDate = null;
    }

    const ownershipFilter = await getOwnedRecordFilter(userId);

    const updated = await SendOff.findOneAndUpdate(
      { $and: [{ _id: id }, ownershipFilter] },
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Record not found or access denied",
      });
    }

    return res.status(200).json({
      success: true,
      data: updated,
      message: "Maintenance record updated successfully",
    });
  } catch (error) {
    console.error("Update SendOff Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE
export const deleteSendOff = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid maintenance record ID",
      });
    }

    const ownershipFilter = await getOwnedRecordFilter(userId);

    const deleted = await SendOff.findOneAndDelete({
      $and: [{ _id: id }, ownershipFilter],
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Record not found or access denied",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Maintenance record deleted successfully",
    });
  } catch (error) {
    console.error("Delete SendOff Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
