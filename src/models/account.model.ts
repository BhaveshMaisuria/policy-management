import { Schema, model } from "mongoose";

const accountSchema = new Schema(
  {
    accountName: { type: String, required: true },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

accountSchema.index({ accountName: 1, userId: 1 }, { unique: true });

export default model("Account", accountSchema);
