import mongoose from "mongoose";

const houseSchema = new mongoose.Schema(
  {
    // System-required: authenticated owner
    userId: {
      type: String,
      required: true,
      index: true,
    },

    // Main form fields
    propertyName: {
      type: String,
      required: true,
      trim: true,
    },
    houseNumber: {
      type: String,
      required: true,
      trim: true,
    },
    doorNumber: {
      type: String,
      required: true,
      trim: true,
    },
    propertyRemarks: {
      type: String,
      trim: true,
      default: "",
    },
    roomType: {
      type: String,
      required: true,
      trim: true,
    },
    propertyType: {
      type: String,
      trim: true,
      default: "",
    },
    suitableFor: {
      type: String,
      required: true,
      trim: true,
    },
    // Number of occupants allowed (used for Shared / Group Living)
    capacity: {
      type: Number,
      default: 1,
      min: 1,
    },

    // More Details — optional
    address: { type: String, trim: true, default: "" },
    landmark: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    district: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    pincode: { type: String, trim: true, default: "" },
    ebNumber: { type: String, trim: true, default: "" },
    propertyTaxNumber: { type: String, trim: true, default: "" },
    rentAmount: { type: String, trim: true, default: "" },
    rentType: { type: String, trim: true, default: "" },
    vacateIntimate: { type: String, trim: true, default: "" },
    advance: { type: String, trim: true, default: "" },
    direction: { type: String, trim: true, default: "" },
    floor: { type: String, trim: true, default: "" },
    maintenance: { type: String, trim: true, default: "" },

    // Owner can manually close or reopen allocations
    allocationClosed: {
      type: Boolean,
      default: false,
    },

    amenities: {
      drinkingWater: { type: Boolean, default: false },
      roWater: { type: Boolean, default: false },
      corporationWater: { type: Boolean, default: false },
      gasConnection: { type: Boolean, default: false },
      wasteDisposalSystem: { type: Boolean, default: false },
      airConditioning: { type: Boolean, default: false },
      heatingSystem: { type: Boolean, default: false },
      inverter: { type: Boolean, default: false },
      wifi: { type: Boolean, default: false },
      housekeeping: { type: Boolean, default: false },
      security: { type: Boolean, default: false },
      cctv: { type: Boolean, default: false },
      emergencyExit: { type: Boolean, default: false },
      garden: { type: Boolean, default: false },
      parking: { type: Boolean, default: false },
      elevator: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

houseSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("House", houseSchema);
