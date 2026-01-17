import { Worker } from "bullmq";
import messageModel from "../models/message.model";
import { redis } from "../config/redis";

const messageWorker = new Worker(
  "messageQueue",
  async (job) => {
    const { messageId } = job.data;

    await messageModel.findByIdAndUpdate(messageId, {
      status: "executed",
      executedAt: new Date(),
    });
  },
  { connection: redis as any },
);

messageWorker.on("completed", (job) => {
  console.log(
    `[MESSAGE EXECUTED] messageId=${job.data.messageId} at ${new Date().toISOString()}`,
  );
});

messageWorker.on("failed", async (job, err) => {
  if (job?.data?.messageId) {
    await messageModel.findByIdAndUpdate(job.data.messageId, {
      status: "failed",
      error: err.message,
    });
  }
});

export default messageWorker;
