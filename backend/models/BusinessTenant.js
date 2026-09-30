import mongoose from "mongoose";

const businessTenantSchema = new mongoose.Schema(
  {
    // ============================
    // Company Information
    // ============================

    companyName: {
      type: String,
      required: true,
    },

    businessType: String,

    industry: String,

    gstNumber: String,

    panNumber: String,

    cinNumber: String,

    registrationNumber: String,

    incorporationDate: Date,

    // ============================
    // Registered Address
    // ============================

    address: String,

    state: String,

    district: String,

    city: String,

    pincode: String,

    landmark: String,

    // ============================
    // Contact Person
    // ============================

    contactPerson: String,

    designation: String,

    mobileNumber: String,

    alternateNumber: String,

    email: String,

    idProofType: String,

    idNumber: String,

    // ============================
    // Lease Information
    // ============================

    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CommercialProperty",
    },

    leaseStartDate: Date,

    leaseEndDate: Date,

    monthlyRent: Number,

    securityDeposit: Number,

    rentDueDay: Number,

    leaseStatus: {
      type: String,
      enum: ["Active", "Expiring Soon", "Expired", "Renewed"],
      default: "Active",
    },

    // ================= KYC =================

    kycStatus: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending",
    },

    verifiedBy: {
      type: String,
      default: "",
    },

    verifiedDate: {
      type: Date,
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    // ============================
    // Documents
    // ============================

    gstCertificate: String,

    panDocument: String,

    incorporationCertificate: String,

    tradeLicense: String,

    companyLogo: String,

    idProofDocument: String,
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("BusinessTenant", businessTenantSchema);
