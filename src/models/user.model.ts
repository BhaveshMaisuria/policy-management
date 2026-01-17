import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    firstName: { type: String, required: true, index: true },
    dob: Date,
    address: String,
    phone: String,
    state: String,
    zip: String,
    email: { type: String, required: true, unique: true },
    gender: String,
    userType: String,
  },
  { timestamps: true },
);

export default model("User", userSchema);
