import mongoose from "mongoose";

const houseSchema = new mongoose.Schema(
  {
    houseNumber: { type: String, required: true },
    address: { type: String, required: true },
    landmark: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },

    ebNumber: String,
    propertyTaxNumber: String,

    rentType: { type: String, required: true },
    vacateIntimate: String,
    advance: String,
    direction: String,
    floor: String,
    roomType: { type: String, required: true },
    maintenance: String,
    suitableFor: String,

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
