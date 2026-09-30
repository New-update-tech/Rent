import mongoose from "mongoose";

const paymentHistorySchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },

    allocationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Allocation",
      required: true,
    },

    rentPaymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RentPayment",
      required: true,
    },

    houseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "House",
      default: null,
    },

    amount: {
      type: Number,
      required: true,
    },

    paymentMethod: {
      type: String,
      default: "Cash",
    },

    paymentDate: {
      type: Date,
      required: true,
    },

    remarks: {
      type: String,
      default: "",
    },

    month: {
      type: Number,
      required: true,
    },

    year: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("PaymentHistory", paymentHistorySchema);
