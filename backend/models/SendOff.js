import mongoose from "mongoose";

const sendOffSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      index: true,
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
    },

    tenantName: String,

    houseNumber: String,

    houseLocation: String,

    handoverDate: Date,

    expensePaidBy: String,

    advance: Number,

    rentBalance: Number,

    drainage: Number,

    expenseNote: {
      type: String,
    },

    tenantPayable: Number,

    tenantCollectible: Number,

    status: {
      type: String,
      default: "Completed",
    },
  },
  { timestamps: true },
);

export default mongoose.model("SendOff", sendOffSchema);
