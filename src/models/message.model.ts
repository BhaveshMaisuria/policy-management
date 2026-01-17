import { Schema, model } from "mongoose";

const messageSchema = new Schema(
  {
    message: {
      type: String,
      required: true,
    },
    day: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["scheduled", "executed", "failed"],
      default: "scheduled",
    },
    executedAt: Date,
    error: String,
  },
  { timestamps: true },
);

export default model("Message", messageSchema);
