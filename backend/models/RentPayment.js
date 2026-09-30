import mongoose from "mongoose";

const rentPaymentSchema = new mongoose.Schema(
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

    receiptNumber: {
      type: String,
      unique: true,
      sparse: true,
    },

    month: {
      type: Number,
      required: true,
    },

    year: {
      type: Number,
      required: true,
    },

    rentAmount: {
      type: Number,
      required: true,
    },

    paidAmount: {
      type: Number,
      default: 0,
    },

    dueAmount: {
      type: Number,
      default: 0,
    },

    paymentDate: {
      type: Date,
    },

    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Bank Transfer", "Cheque"],
      default: "Cash",
    },

    status: {
      type: String,
      enum: ["Pending", "Partial", "Paid", "Overdue"],
      default: "Pending",
    },

    remarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);
rentPaymentSchema.pre("save", async function () {
  if (!this.receiptNumber) {
    const today = new Date();

    const date =
      today.getFullYear().toString() +
      String(today.getMonth() + 1).padStart(2, "0") +
      String(today.getDate()).padStart(2, "0");

    const random = Math.floor(1000 + Math.random() * 9000);

    this.receiptNumber = `RCPT-${date}-${random}`;
  }
});
rentPaymentSchema.index({
  allocationId: 1,
  month: 1,
  year: 1,
});

const RentPayment = mongoose.model("RentPayment", rentPaymentSchema);

export default RentPayment;
