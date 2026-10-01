import mongoose from "mongoose";

const hotelHousekeepingSchema = new mongoose.Schema(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HotelRoom",
      required: true,
    },

    assignedTo: {
      type: String,
      trim: true,
    },

    cleaningDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    startTime: {
      type: String,
    },

    completedTime: {
      type: String,
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
    },

    cleaningType: {
      type: String,
      enum: ["Regular", "Deep Cleaning", "Checkout Cleaning"],
      default: "Regular",
    },

    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const HotelHousekeeping = mongoose.model(
  "HotelHousekeeping",
  hotelHousekeepingSchema,
);

export default HotelHousekeeping;
