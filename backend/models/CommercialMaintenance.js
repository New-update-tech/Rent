import mongoose from "mongoose";

const commercialMaintenanceSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CommercialProperty",
      required: true,
    },

    expenseTitle: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      enum: [
        "Electrical",
        "Plumbing",
        "Painting",
        "Cleaning",
        "Security",
        "Lift",
        "Water",
        "General",
      ],
      default: "General",
    },

    amount: {
      type: Number,
      required: true,
    },

    expenseDate: {
      type: Date,
      default: Date.now,
    },

    remarks: String,

    receipt: String,
  },
  {
    timestamps: true,
  },
);

export default mongoose.model(
  "CommercialMaintenance",
  commercialMaintenanceSchema,
);
