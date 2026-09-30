import mongoose from "mongoose";

const commercialRentPaymentSchema = new mongoose.Schema(
  {
    leaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CommercialLease",
      required: true,
    },

    businessTenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessTenant",
      required: true,
    },

    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CommercialProperty",
      required: true,
    },

    companyName: {
      type: String,
      required: true,
    },

    month: {
      type: Number,
      required: true,
    },

    year: {
      type: Number,
      required: true,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    monthlyRent: {
      type: Number,
      required: true,
    },

    maintenanceCharge: {
      type: Number,
      default: 0,
    },

    gstAmount: {
      type: Number,
      default: 0,
    },

    totalAmount: {
      type: Number,
      default: 0,
    },

    paidAmount: {
      type: Number,
      default: 0,
    },

    balanceAmount: {
      type: Number,
      default: 0,
    },

    paymentDate: Date,

    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Bank Transfer", "Cheque", "Card"],
      default: "Cash",
    },

    receiptNumber: {
      type: String,
      unique: true,
    },

    receiptNumber: {
      type: String,
      unique: true,
    },

    receiptGeneratedAt: {
      type: Date,
    },
    transactionId: String,

    remarks: String,

    status: {
      type: String,
      enum: ["Pending", "Partial", "Paid", "Overdue"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  },
);

commercialRentPaymentSchema.index(
  {
    leaseId: 1,
    month: 1,
    year: 1,
  },
  {
    unique: true,
  },
);

export default mongoose.model(
  "CommercialRentPayment",
  commercialRentPaymentSchema,
);
