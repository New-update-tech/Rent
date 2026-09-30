import mongoose from "mongoose";

const commercialLeaseSchema = new mongoose.Schema(
  {
    leaseNumber: {
      type: String,
      unique: true,
    },

    // Relations
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CommercialProperty",
      required: true,
    },

    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessTenant",
      required: true,
    },

    // Lease Details
    agreementDate: {
      type: Date,
      required: true,
    },

    leaseStartDate: {
      type: Date,
      required: true,
    },

    leaseEndDate: {
      type: Date,
      required: true,
    },

    leaseType: {
      type: String,
      enum: ["Monthly", "Yearly", "Long Term"],
      default: "Yearly",
    },

    rentDueDay: {
      type: Number,
      default: 1,
    },

    // Financial
    monthlyRent: Number,

    securityDeposit: Number,

    maintenanceCharge: Number,

    gstPercentage: {
      type: Number,
      default: 18,
    },

    lateFee: {
      type: Number,
      default: 0,
    },

    // Terms
    noticePeriod: {
      type: Number,
      default: 30,
    },

    lockInPeriod: {
      type: Number,
      default: 12,
    },

    escalationPercentage: {
      type: Number,
      default: 5,
    },

    escalationAfterMonths: {
      type: Number,
      default: 12,
    },

    // Utilities
    electricityBy: {
      type: String,
      enum: ["Owner", "Tenant"],
      default: "Tenant",
    },

    waterBy: {
      type: String,
      enum: ["Owner", "Tenant"],
      default: "Tenant",
    },

    renewalHistory: [
      {
        renewedOn: {
          type: Date,
          default: Date.now,
        },

        previousEndDate: Date,

        newEndDate: Date,

        previousRent: Number,

        newRent: Number,

        remarks: String,

        renewedBy: String,
      },
    ],

    // Documents
    agreementPdf: String,

    signedAgreement: String,

    ownerSignature: String,

    tenantSignature: String,

    // Status
    status: {
      type: String,
      enum: ["Draft", "Pending", "Active", "Expired", "Renewed", "Terminated"],
      default: "Draft",
    },
  },
  { timestamps: true },
);

export default mongoose.model("CommercialLease", commercialLeaseSchema);
