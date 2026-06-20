import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: String,

    email: {
      type: String,
      unique: true,
    },

    password: String,

    role: {
      type: String,
      enum: ["ADMIN", "SCORER", "VIEWER"],
      default: "VIEWER",
    },
  },
  { timestamps: true },
);

export default mongoose.model("User", UserSchema);
