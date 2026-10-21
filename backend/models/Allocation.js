import mongoose from "mongoose";

const allocationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    // Link with tenant collection
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: false,
      default: null,
    },

    // Snapshot fields (useful even if tenant later changes)
    tenantName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    // House details
    houseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "House",
      required: true,
    },

    houseLocation: {
      type: String,
      required: true,
      trim: true,
    },

    totalMembers: {
      type: Number,
      default: 1,
      min: 1,
    },

    // Financials
    advanceAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    rentAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Rent Due Day
    rentDueDay: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      max: 31,
    },

    // Dates
    keyHandoverDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    vacateDate: {
      type: Date,
      default: null,
    },

    // Allocation lifecycle
    status: {
      type: String,
      enum: ["Active", "Vacated"],
      default: "Active",
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Notes
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  { timestamps: true },
);

/* ---------- Indexes ---------- */

// Find an owner's allocations, newest first.
allocationSchema.index({ userId: 1, createdAt: -1 });

// Find an owner's active allocations for a house.
allocationSchema.index({ userId: 1, houseId: 1, status: 1 });

// Find an owner's allocation history for a tenant.
allocationSchema.index({ userId: 1, tenantId: 1, createdAt: -1 });

/* ---------- Optional Auto Logic ---------- */

// If vacateDate added, auto change status
allocationSchema.pre("save", function () {
  if (this.vacateDate && this.status === "Active") {
    this.status = "Vacated";
  }
});

const Allocation = mongoose.model("Allocation", allocationSchema);

export default Allocation;
