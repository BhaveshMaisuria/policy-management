import { Schema, model } from "mongoose";

const lobSchema = new Schema(
  {
    category_name: { type: String, required: true, unique: true },
  },
  {
    timestamps: true,
  },
);

export default model("LOB", lobSchema);
