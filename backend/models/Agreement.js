import mongoose from "mongoose";

const agreementSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    template: {
      type: String,
      enum: ["Residential", "PG"],
      default: "Residential",
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      default: null,
    },
    tenantName: {
      type: String,
      trim: true,
      default: "",
    },
    houseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "House",
      default: null,
    },
    houseNumber: {
      type: String,
      trim: true,
      default: "",
    },
    agreementDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      default: null,
    },
    periodMonths: {
      type: Number,
      default: 11,
    },
    rentAmount: {
      type: Number,
      default: 0,
    },
    advanceAmount: {
      type: Number,
      default: 0,
    },

    // Signed / scanned copy fields (backward-compatible optional defaults)
    signedDocumentUrl: {
      type: String,
      default: "",
    },
    signedDocumentName: {
      type: String,
      default: "",
    },
    signedUploadedAt: {
      type: Date,
      default: null,
    },
    agreementStatus: {
      type: String,
      enum: ["Draft", "Signed"],
      default: "Draft",
    },
  },
  { timestamps: true },
);

agreementSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Agreement", agreementSchema);
