import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true, unique: true },
    userName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    image: { type: String, required: true },

    recentSearchCities: [{ type: String }],
  },
  { timestamps: true },
);
export default mongoose.model("User", userSchema);
