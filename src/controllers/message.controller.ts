import { Request, Response } from "express";
import messageModel from "../models/message.model";
import { messageQueue } from "../queues/message.queue";

export const scheduleMessage = async (req: Request, res: Response) => {
  try {
    const { message, day, time } = req.body;

    const scheduledAt = new Date(`${day}T${time}:00`);
    const delay = scheduledAt.getTime() - Date.now();

    if (delay <= 0) {
      return res
        .status(400)
        .json({ message: "Scheduled time must be in the future" });
    }

    const msg = await messageModel.create({
      message,
      day,
      time,
      scheduledAt,
      status: "scheduled",
    });

    await messageQueue.add(
      "insertMessage",
      { messageId: msg._id },
      {
        delay,
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
      },
    );

    res.status(201).json({
      success: true,
      id: msg._id,
      scheduledAt,
      status: "scheduled",
    });
  } catch (err) {
    console.error("Schedule message error:", err);
    res.status(500).json({ message: "Failed to schedule message" });
  }
};
