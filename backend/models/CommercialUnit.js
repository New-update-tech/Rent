import mongoose from "mongoose";

const commercialUnitSchema = new mongoose.Schema(
  {
    // Parent Property
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CommercialProperty",
      required: true,
    },

    // Unit Details
    unitNumber: {
      type: String,
      required: true,
      trim: true,
    },

    unitType: {
      type: String,
      required: true,
      enum: [
        "Office",
        "Shop",
        "Room",
        "Suite",
        "Warehouse",
        "Garage",
        "Floor",
        "Land",
        "Other",
      ],
    },

    floor: {
      type: String,
      default: "Ground",
    },

    area: {
      type: Number,
      required: true,
    },

    // Rent Details
    monthlyRent: {
      type: Number,
      required: true,
    },

    securityDeposit: {
      type: Number,
      default: 0,
    },

    maintenanceCharge: {
      type: Number,
      default: 0,
    },

    electricityMeterNo: {
      type: String,
      default: "",
    },

    waterMeterNo: {
      type: String,
      default: "",
    },

    // Amenities
    furnished: {
      type: Boolean,
      default: false,
    },

    parking: {
      type: Boolean,
      default: false,
    },

    airConditioned: {
      type: Boolean,
      default: false,
    },

    internetAvailable: {
      type: Boolean,
      default: false,
    },

    // Availability
    status: {
      type: String,
      enum: ["Vacant", "Occupied", "Reserved", "Maintenance"],
      default: "Vacant",
    },

    description: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const CommercialUnit = mongoose.model("CommercialUnit", commercialUnitSchema);

export default CommercialUnit;
