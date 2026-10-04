import mongoose from "mongoose";

const houseSchema = new mongoose.Schema(
  {
    // 🔐 Owner of this house
    userId: {
      type: String,
      required: true,
      index: true,
    },

    houseNumber: { type: String, required: true },
    address: { type: String, required: true },
    doorNumber: { type: String, required: true },
    landmark: { type: String },
    city: { type: String, required: true },
    district: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },

    ebNumber: { type: String },
    propertyTaxNumber: { type: String },
    rentAmount: { type: String, required: true },
    rentType: { type: String, required: true },
    vacateIntimate: { type: String },
    advance: { type: String },
    direction: { type: String },
    floor: { type: String },
    roomType: { type: String, required: true },
    maintenance: { type: String },
    suitableFor: { type: String },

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

export default mongoose.model("House", houseSchema);
