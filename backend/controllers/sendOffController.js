import mongoose from "mongoose";
import SendOff from "../models/SendOff.js";
import Tenant from "../models/Tenant.js";
import Allocation from "../models/Allocation.js";
import House from "../models/House.js";
import Refund from "../models/refundModel.js";
import { createNotification } from "../services/notificationService.js";

const editableFields = [
  "allocationId",
  "tenantName",
  "houseNumber",
  "houseLocation",
  "handoverDate",
  "expensePaidBy",
  "advance",
  "rentBalance",
  "drainage",
  "deductions",
  "totalDeductions",
  "tenantPaidExpense",
  "pendingDues",
  "finalRefund",
  "expenseNote",
  "tenantPayable",
  "tenantCollectible",
  "status",
  "refundSettled",
  "settledAt",
  "settledAmount",
];

const normalizeDeductions = (deductions) => {
  if (!Array.isArray(deductions)) return null;

  const cleaned = [];
  for (const row of deductions) {
    const label = String(row?.label || "").trim();
    const rawAmount = row?.amount;
    if (!label && (rawAmount === "" || rawAmount == null)) continue;

    const amount = Number(rawAmount ?? 0);
    if (!Number.isFinite(amount) || amount < 0) {
      return { error: "Each deduction amount must be a valid non-negative number" };
    }
    cleaned.push({ label: label || "Deduction", amount });
  }

  return { items: cleaned };
};

const getUserId = (req) => req.auth?.()?.userId;

const getOwnedRecordFilter = async (userId) => {
  // Tenants owned by this Clerk user
  const tenantIds = await Tenant.find({ userId }).distinct("_id");

  return {
    $or: [
      { userId },
      {
        $or: [{ userId: { $exists: false } }, { userId: null }, { userId: "" }],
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

    // Support multiple deduction rows + tenant-paid expenses while keeping legacy payloads working
    if (
      Array.isArray(payload.deductions) ||
      payload.tenantPaidExpense !== undefined
    ) {
      let deductionItems = [];
      if (Array.isArray(payload.deductions)) {
        const normalized = normalizeDeductions(payload.deductions);
        if (normalized?.error) {
          return res.status(400).json({
            success: false,
            message: normalized.error,
          });
        }
        deductionItems = normalized.items;
      }

      const advance = Number(payload.advance ?? 0);
      const pendingDues = Number(payload.pendingDues ?? payload.rentBalance ?? 0);
      const tenantPaidExpense = Number(payload.tenantPaidExpense ?? 0);
      if (!Number.isFinite(tenantPaidExpense) || tenantPaidExpense < 0) {
        return res.status(400).json({
          success: false,
          message: "Tenant-paid expense must be a valid non-negative number",
        });
      }

      const totalDeductions = Array.isArray(payload.deductions)
        ? deductionItems.reduce((sum, row) => sum + row.amount, 0)
        : Number(payload.drainage ?? 0);
      const finalRefund =
        advance + tenantPaidExpense - totalDeductions - pendingDues;

      if (Array.isArray(payload.deductions)) {
        payload.deductions = deductionItems;
      }
      payload.tenantPaidExpense = tenantPaidExpense;
      payload.totalDeductions = totalDeductions;
      payload.pendingDues = pendingDues;
      payload.finalRefund = finalRefund;
      payload.drainage =
        payload.drainage !== undefined ? Number(payload.drainage) : totalDeductions;
      payload.tenantPayable = totalDeductions + pendingDues;
      payload.tenantCollectible = finalRefund;
    }

    // Verify allocation ownership when an allocation is linked.
    if (payload.allocationId) {
      if (!mongoose.isValidObjectId(payload.allocationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid allocation ID",
        });
      }
      const allocationDoc = await Allocation.findOne({
        _id: payload.allocationId,
        userId,
      });
      if (!allocationDoc) {
        return res.status(403).json({
          success: false,
          message: "You cannot create a record for this allocation",
        });
      }
    }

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

    const ownershipFilter = await getOwnedRecordFilter(userId);

    const sendoffs = await SendOff.find(ownershipFilter)
      .sort({ createdAt: -1 })
      .lean();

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

    if (updates.deductions !== undefined) {
      const normalized = normalizeDeductions(updates.deductions);
      if (!normalized || normalized.error) {
        return res.status(400).json({
          success: false,
          message: normalized?.error || "Deductions must be an array",
        });
      }
      updates.deductions = normalized.items;
      updates.totalDeductions = normalized.items.reduce(
        (sum, row) => sum + row.amount,
        0,
      );
    }

    for (const field of [
      "advance",
      "rentBalance",
      "drainage",
      "totalDeductions",
      "tenantPaidExpense",
      "pendingDues",
      "finalRefund",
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

    if (
      updates.tenantPaidExpense !== undefined &&
      updates.tenantPaidExpense !== null &&
      updates.tenantPaidExpense < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Tenant-paid expense must be a valid non-negative number",
      });
    }

    const ownershipFilter = await getOwnedRecordFilter(userId);
    const existing = await SendOff.findOne({
      $and: [{ _id: id }, ownershipFilter],
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Record not found or access denied",
      });
    }

    const shouldRecalculate =
      Object.prototype.hasOwnProperty.call(updates, "advance") ||
      Object.prototype.hasOwnProperty.call(updates, "tenantPaidExpense") ||
      Object.prototype.hasOwnProperty.call(updates, "pendingDues") ||
      Object.prototype.hasOwnProperty.call(updates, "rentBalance") ||
      Object.prototype.hasOwnProperty.call(updates, "deductions");

    if (shouldRecalculate) {
      const effectiveDeductions =
        updates.deductions !== undefined
          ? updates.deductions
          : existing.deductions;
      const totalDeductions =
        Array.isArray(effectiveDeductions) && effectiveDeductions.length > 0
          ? effectiveDeductions.reduce(
              (sum, row) => sum + Number(row.amount || 0),
              0,
            )
          : updates.deductions !== undefined
            ? 0
            : Number(updates.drainage ?? existing.drainage ?? 0);
      const advance = Number(updates.advance ?? existing.advance ?? 0);
      const tenantPaidExpense = Number(
        updates.tenantPaidExpense ?? existing.tenantPaidExpense ?? 0,
      );
      const pendingDues = Number(
        updates.pendingDues ??
          updates.rentBalance ??
          existing.pendingDues ??
          existing.rentBalance ??
          0,
      );
      const finalRefund =
        advance + tenantPaidExpense - totalDeductions - pendingDues;

      updates.totalDeductions = totalDeductions;
      updates.pendingDues = pendingDues;
      updates.tenantPaidExpense = tenantPaidExpense;
      updates.finalRefund = finalRefund;
      updates.tenantPayable = totalDeductions + pendingDues;
      updates.tenantCollectible = finalRefund;
    }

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

// SETTLE REFUND & SYNC GLOBAL STATUS (SendOff + Refund + Allocation + Tenant + House)
export const settleSendOffRefund = async (req, res) => {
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
        message: "Invalid send-off record ID",
      });
    }

    const ownershipFilter = await getOwnedRecordFilter(userId);
    const sendoff = await SendOff.findOne({
      $and: [{ _id: id }, ownershipFilter],
    });

    if (!sendoff) {
      return res.status(404).json({
        success: false,
        message: "Send-off record not found or access denied",
      });
    }

    const now = new Date();
    const parsedHandover = sendoff.handoverDate
      ? new Date(sendoff.handoverDate)
      : null;
    const effectiveVacateDate =
      parsedHandover && !Number.isNaN(parsedHandover.getTime())
        ? parsedHandover
        : now;

    const rawRefund = Number(
      sendoff.finalRefund ?? sendoff.tenantCollectible ?? 0,
    );
    const settledAmount = Number.isFinite(rawRefund) ? rawRefund : 0;

    // 1. Mark Send-Off record settled without re-validating unrelated legacy fields
    const updatedSendOff = await SendOff.findOneAndUpdate(
      { _id: sendoff._id },
      {
        $set: {
          status: "Settled",
          refundSettled: true,
          settledAt: now,
          settledAmount,
        },
      },
      { new: true },
    );

    // 2. Sync any matching Refund records (non-fatal if none exist)
    try {
      await Refund.updateMany(
        { sendoffId: sendoff._id, userId },
        { $set: { status: "Settled" } },
      );
    } catch (refundError) {
      console.error("Refund sync error (non-fatal):", refundError.message);
    }

    // 3. Find and mark the matching Allocation as Vacated (Inactive / Vacated)
    const rawAllocationId =
      sendoff.allocationId && typeof sendoff.allocationId === "object"
        ? sendoff.allocationId._id
        : sendoff.allocationId;
    const rawTenantId =
      sendoff.tenantId && typeof sendoff.tenantId === "object"
        ? sendoff.tenantId._id
        : sendoff.tenantId;
    const safeTenantId =
      rawTenantId && mongoose.isValidObjectId(rawTenantId)
        ? rawTenantId
        : null;

    let allocation = null;
    if (rawAllocationId && mongoose.isValidObjectId(rawAllocationId)) {
      allocation = await Allocation.findOne({
        _id: rawAllocationId,
        userId,
      }).lean();
    }
    if (!allocation && safeTenantId) {
      allocation = await Allocation.findOne({
        tenantId: safeTenantId,
        userId,
        status: "Active",
        isDeleted: { $ne: true },
      })
        .sort({ createdAt: -1 })
        .lean();
    }
    if (!allocation && sendoff.houseNumber) {
      const matchedHouses = await House.find({
        userId,
        houseNumber: String(sendoff.houseNumber).trim(),
      }).distinct("_id");
      if (matchedHouses.length > 0) {
        const escapedName = sendoff.tenantName
          ? String(sendoff.tenantName)
              .trim()
              .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
          : "";
        allocation = await Allocation.findOne({
          userId,
          houseId: { $in: matchedHouses },
          status: "Active",
          isDeleted: { $ne: true },
          ...(escapedName
            ? { tenantName: new RegExp(`^${escapedName}$`, "i") }
            : {}),
        })
          .sort({ createdAt: -1 })
          .lean();
      }
    }

    const rawHouseId =
      allocation?.houseId && typeof allocation.houseId === "object"
        ? allocation.houseId._id
        : allocation?.houseId;
    const houseIdToReopen =
      rawHouseId && mongoose.isValidObjectId(rawHouseId) ? rawHouseId : null;

    let updatedAllocation = allocation;
    if (allocation?._id) {
      updatedAllocation = await Allocation.findOneAndUpdate(
        { _id: allocation._id, userId },
        {
          $set: {
            status: "Vacated",
            vacateDate: effectiveVacateDate,
          },
        },
        { new: true },
      );
    }

    // 4. Mark Tenant as Inactive / Vacated with occupied/vacated dates
    const allocTenantId =
      allocation?.tenantId && typeof allocation.tenantId === "object"
        ? allocation.tenantId._id
        : allocation?.tenantId;
    const targetTenantId =
      safeTenantId ||
      (allocTenantId && mongoose.isValidObjectId(allocTenantId)
        ? allocTenantId
        : null);

    let updatedTenant = null;
    if (targetTenantId) {
      const tenantUpdates = {
        status: "Inactive / Vacated",
        vacatedDate: effectiveVacateDate,
      };
      if (allocation?.keyHandoverDate) {
        const parsedOccupied = new Date(allocation.keyHandoverDate);
        if (!Number.isNaN(parsedOccupied.getTime())) {
          tenantUpdates.occupiedDate = parsedOccupied;
        }
      }
      updatedTenant = await Tenant.findOneAndUpdate(
        { _id: targetTenantId, userId },
        { $set: tenantUpdates },
        { new: true },
      );
    }

    // 5. Ensure Property / House is open & ready to occupy immediately
    let updatedHouse = null;
    if (houseIdToReopen) {
      updatedHouse = await House.findOneAndUpdate(
        { _id: houseIdToReopen, userId },
        { $set: { allocationClosed: false } },
        { new: true },
      );
    } else if (sendoff.houseNumber) {
      updatedHouse = await House.findOneAndUpdate(
        { userId, houseNumber: String(sendoff.houseNumber).trim() },
        { $set: { allocationClosed: false } },
        { new: true },
      );
    }

    try {
      await createNotification({
        userId,
        title: "Tenant Exit Refund Settled",
        message: `${sendoff.tenantName || "Tenant"} vacated Property ${sendoff.houseNumber || "-"}. Refund settled (₹${settledAmount}). Property is now Ready to Occupy.`,
        type: "success",
        priority: "Medium",
        tenantId: targetTenantId || undefined,
        houseId: updatedHouse?._id || undefined,
      });
    } catch (notificationError) {
      console.error("Settle notification failed:", notificationError.message);
    }

    return res.status(200).json({
      success: true,
      message:
        "Refund settled. Tenant marked Inactive / Vacated, allocation closed, and property is now Ready to Occupy.",
      data: {
        sendoff: updatedSendOff,
        allocation: updatedAllocation,
        tenant: updatedTenant,
        house: updatedHouse,
      },
    });
  } catch (error) {
    console.error("Settle SendOff Refund Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to settle send-off refund",
    });
  }
};
