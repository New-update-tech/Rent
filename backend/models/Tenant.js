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
    phone: { type: String, required: true },
    relativeNumber: { type: String },
    houseNumber: { type: String },
    doorNumber: { type: String },
    address: { type: String },
    city: { type: String },
    state: { type: String },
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
  },
  { timestamps: true },
);

const Tenant = mongoose.model("Tenant", tenantSchema);

export default Tenant;
