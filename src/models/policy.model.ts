import { Schema, model } from "mongoose";

const policySchema = new Schema(
  {
    policy_number: { type: String, required: true, unique: true },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    policy_start_date: Date,
    policy_end_date: Date,
    categoryId: { type: Schema.Types.ObjectId, ref: "LOB" },
    companyId: { type: Schema.Types.ObjectId, ref: "Carrier" },
  },
  { timestamps: true },
);

export default model("Policy", policySchema);
