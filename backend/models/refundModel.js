import mongoose from "mongoose";

const refundSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant" },
    houseId: { type: mongoose.Schema.Types.ObjectId, ref: "House" },

    advanceAmount: Number,
    pendingRent: Number,
    maintenanceCost: Number,
    damageCost: Number,

    totalDeduction: Number,
    refundAmount: Number,

    status: { type: String, default: "Pending" },
  },
  { timestamps: true },
);

export default mongoose.model("Refund", refundSchema);
