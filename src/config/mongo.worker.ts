import mongoose from "mongoose";

export const connectWorkerDB = async () => {
  if (mongoose.connection.readyState === 1) return;

  await mongoose.connect(process.env.MONGO_URI!, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });
};
