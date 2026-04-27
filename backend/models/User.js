import { PhoneNumber } from "@clerk/express";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    userName: { type: String, required: true },
    email: { type: String, required: true },
    image: { type: String, required: true },
    phoneNumber: { type: PhoneNumber, required: true },
    recentSearchCities: [{ type: String }],
  },
  { timestamps: true },
);
export default mongoose.model("User", userSchema);
