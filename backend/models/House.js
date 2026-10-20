import mongoose from "mongoose";

const houseSchema = new mongoose.Schema(
  {
    // System-required: authenticated owner
    userId: {
      type: String,
      required: true,
      index: true,
    },

    // Mandatory property fields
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
    city: {
      type: String,
      required: true,
      trim: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    rentAmount: {
      type: String,
      required: true,
      trim: true,
    },

    // Optional property details
    address: { type: String, trim: true },
    landmark: { type: String, trim: true },
    pincode: { type: String, trim: true },
    ebNumber: { type: String, trim: true },
    propertyTaxNumber: { type: String, trim: true },
    rentType: { type: String, trim: true },
    vacateIntimate: { type: String, trim: true },
    advance: { type: String, trim: true },
    direction: { type: String, trim: true },
    floor: { type: String, trim: true },
    roomType: { type: String, trim: true },
    maintenance: { type: String, trim: true },
    suitableFor: {
      type: String,
      trim: true,
    },

    // Owner can manually close or reopen allocations
    allocationClosed: {
      type: Boolean,
      default: false,
    },

    amenities: {
      drinkingWater: Boolean,
      roWater: Boolean,
      corporationWater: Boolean,
      gasConnection: Boolean,
      wasteDisposalSystem: Boolean,
      airConditioning: Boolean,
      heatingSystem: Boolean,
      inverter: Boolean,
      wifi: Boolean,
      housekeeping: Boolean,
      security: Boolean,
      cctv: Boolean,
      emergencyExit: Boolean,
      garden: Boolean,
      parking: Boolean,
      elevator: Boolean,
    },
  },
  { timestamps: true },
);
houseSchema.index({ userId: 1, createdAt: -1 });
export default mongoose.model("House", houseSchema);
