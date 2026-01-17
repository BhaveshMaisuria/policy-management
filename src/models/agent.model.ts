import { Schema, model } from "mongoose";

const agentSchema = new Schema(
  {
    agentName: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true },
);

export default model("Agent", agentSchema);
