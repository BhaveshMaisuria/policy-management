import { Schema, model } from "mongoose";
export default model(
  "Carrier",
  new Schema({ company_name: String }, { timestamps: true }),
);
