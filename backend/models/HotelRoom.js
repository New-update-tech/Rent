import mongoose from "mongoose";

const hotelRoomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    roomType: {
      type: String,
      required: true,
      enum: ["Single", "Double", "Deluxe", "Suite"],
    },

    floor: {
      type: Number,
      required: true,
    },

    pricePerNight: {
      type: Number,
      required: true,
    },

    capacity: {
      type: Number,
      required: true,
      default: 2,
    },

    bedType: {
      type: String,
      required: true,
    },

    amenities: [
      {
        type: String,
      },
    ],

    status: {
      type: String,
      enum: ["Available", "Occupied", "Cleaning", "Maintenance"],
      default: "Available",
    },

    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const HotelRoom = mongoose.model("HotelRoom", hotelRoomSchema);

export default HotelRoom;
