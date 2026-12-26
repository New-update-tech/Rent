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

    allocationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Allocation",
      default: null,
    },

    tenantName: String,

    houseNumber: String,

    houseLocation: String,

    handoverDate: Date,

    expensePaidBy: String,

    advance: Number,

    rentBalance: Number,

    drainage: Number,

    deductions: {
      type: [
        {
          label: { type: String, trim: true, default: "" },
          amount: { type: Number, default: 0, min: 0 },
        },
      ],
      default: [],
    },

    totalDeductions: {
      type: Number,
      default: 0,
    },

    tenantPaidExpense: {
      type: Number,
      default: 0,
    },

    pendingDues: {
      type: Number,
      default: 0,
    },

    finalRefund: {
      type: Number,
      default: 0,
    },

    expenseNote: {
      type: String,
    },

    tenantPayable: Number,

    tenantCollectible: Number,

    status: {
      type: String,
      default: "Completed",
    },

    refundSettled: {
      type: Boolean,
      default: false,
    },

    settledAt: {
      type: Date,
      default: null,
    },

    settledAmount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

export default mongoose.model("SendOff", sendOffSchema);
