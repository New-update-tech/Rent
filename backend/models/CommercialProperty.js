import mongoose from "mongoose";

const commercialPropertySchema = new mongoose.Schema(
  {
    // ================= Basic Information =================
    propertyName: {
      type: String,
      required: true,
      trim: true,
    },

    propertyCode: {
      type: String,
      unique: true,
      trim: true,
    },

    propertyType: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    // ================= Address =================
    address: String,
    landmark: String,
    city: String,
    district: String,
    state: String,
    pincode: String,

    // ================= Building Information =================
    totalFloors: Number,
    totalUnits: Number,
    totalArea: Number,
    yearBuilt: Number,

    // ================= Amenities =================
    amenities: {
      lift: { type: Boolean, default: false },
      parking: { type: Boolean, default: false },
      cctv: { type: Boolean, default: false },
      security: { type: Boolean, default: false },
      powerBackup: { type: Boolean, default: false },
      fireSafety: { type: Boolean, default: false },
      internet: { type: Boolean, default: false },
      cafeteria: { type: Boolean, default: false },
      elevator: { type: Boolean, default: false },
      wheelchairAccess: { type: Boolean, default: false },
    },

    // ================= Financial =================
    monthlyMaintenance: Number,
    propertyTax: Number,
    insuranceAmount: Number,
    securityDeposit: Number,

    electricityChargeType: {
      type: String,
      default: "Meter Based",
    },

    waterChargeType: {
      type: String,
      default: "Included",
    },

    // ================= Owner =================
    ownerName: String,
    ownerPhone: String,
    ownerEmail: String,

    // ================= Manager =================
    managerName: String,
    managerPhone: String,
    managerEmail: String,

    // ================= Additional =================
    description: String,
    officeHours: String,
    smokingPolicy: String,
    petPolicy: String,
    notes: String,

    // ================= Images =================
    coverImage: String,

    galleryImages: [String],

    // ================= Documents =================
    ownershipDocument: String,
    floorPlan: String,
    approvalDocument: String,
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("CommercialProperty", commercialPropertySchema);
