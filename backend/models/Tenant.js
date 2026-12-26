import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    // 🔐 Owner of this tenant record
    userId: {
      type: String,
      required: true,
      index: true,
    },
    tenantName: { type: String, required: true },
    phone: { type: String },
    relativeNumber: { type: String },
    houseNumber: { type: String },
    doorNumber: {
      type: String,
      default: "",
    },
    address: {
      type: String,
      default: "",
    },
    city: { type: String, required: true },
    state: { type: String, required: true },
    religion: { type: String },
    workingLocation: { type: String },
    monthlyRent: { type: String },

    totalMembers: { type: Number },
    joinDate: { type: String },
    nationality: { type: String },
    maritalStatus: { type: String },

    aadharFile: String,
    panFile: String,
    rationFile: String,
    idFile: String,
    photoFile: String,

    status: {
      type: String,
      enum: ["Active", "Inactive / Vacated"],
      default: "Active",
    },
    occupiedDate: {
      type: Date,
      default: null,
    },
    vacatedDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

tenantSchema.index({ userId: 1, createdAt: -1 });

const Tenant = mongoose.model("Tenant", tenantSchema);

export default Tenant;
