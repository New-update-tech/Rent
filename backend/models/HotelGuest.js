import mongoose from "mongoose";

const hotelGuestSchema = new mongoose.Schema(
  {
    guestName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    idProofType: {
      type: String,
      enum: ["Aadhaar", "Passport", "Driving License", "Voter ID", "Other"],
      required: true,
    },

    idProofNumber: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
    },

    numberOfGuests: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },

    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HotelRoom",
      required: true,
    },

    checkInDate: {
      type: Date,
      required: true,
    },

    expectedCheckOutDate: {
      type: Date,
      required: true,
    },
    actualCheckOutDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["Reserved", "Checked-In", "Checked-Out", "Cancelled"],
      default: "Reserved",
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

const HotelGuest = mongoose.model("HotelGuest", hotelGuestSchema);

export default HotelGuest;
