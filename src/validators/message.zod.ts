import { z } from "zod";

export const scheduleMessageSchema = z.object({
  body: z.object({
    message: z.string().min(1),
    day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid day format"),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  }),
});
