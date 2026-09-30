import mongoose from "mongoose";

const leaseHistorySchema = new mongoose.Schema(
  {
    businessTenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessTenant",
      required: true,
    },

    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CommercialProperty",
    },

    leaseStartDate: Date,

    leaseEndDate: Date,

    monthlyRent: Number,

    securityDeposit: Number,

    rentDueDay: Number,

    renewedAt: {
      type: Date,
      default: Date.now,
    },

    notes: String,
  },
  { timestamps: true },
);

export default mongoose.model("LeaseHistory", leaseHistorySchema);
