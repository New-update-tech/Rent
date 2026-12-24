import mongoose from "mongoose";
import Refund from "../models/refundModel.js";
import SendOff from "../models/SendOff.js";
import Tenant from "../models/Tenant.js";

const getUserId = (req) => req.auth?.()?.userId;

export const createRefund = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { sendoffId, damageCost = 0 } = req.body;

    if (!sendoffId || !mongoose.isValidObjectId(sendoffId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid sendoff record",
      });
    }

    const tenantIds = await Tenant.find({ userId }).distinct("_id");

    // Get sendoff data owned by the signed-in user
    const sendoff = await SendOff.findOne({
      _id: sendoffId,
      $or: [
        { userId },
        { userId: { $exists: false }, tenantId: { $in: tenantIds } },
      ],
    });

    if (!sendoff) {
      return res.status(404).json({
        success: false,
        message: "Sendoff record not found",
      });
    }

    const advance = Number(sendoff.advance ?? 0);
    const pendingRent = Number(sendoff.rentBalance ?? 0);
    const maintenance = Number(sendoff.drainage ?? 0);
    const damage = Number(damageCost ?? 0);

    if (
      !Number.isFinite(damage) ||
      damage < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Damage cost must be a valid non-negative number",
      });
    }

    const totalDeduction = pendingRent + maintenance + damage;
    const refundAmount = advance - totalDeduction;

    const refund = await Refund.create({
      userId,
      sendoffId: sendoff._id,
      tenantId: sendoff.tenantId || undefined,
      tenantName: sendoff.tenantName || "",
      houseNumber: sendoff.houseNumber || "",
      advanceAmount: advance,
      pendingRent,
      maintenanceCost: maintenance,
      damageCost: damage,
      totalDeduction,
      refundAmount,
    });

    return res.status(201).json({ success: true, data: refund });
  } catch (error) {
    console.error("Create Refund Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to calculate refund",
    });
  }
};

export const getAllRefunds = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const refunds = await Refund.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: refunds,
    });
  } catch (error) {
    console.error("Get Refunds Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load refunds",
    });
  }
};
