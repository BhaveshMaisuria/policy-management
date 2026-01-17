import { Router } from "express";
import { scheduleMessage } from "../../controllers/message.controller";
import { validate } from "../../middlewares/zod.middleware";
import { scheduleMessageSchema } from "../../validators/message.zod";

const router = Router();

/**
 * @swagger
 * /message/schedule:
 *   post:
 *     summary: Schedule a message for a future date & time
 *     tags:
 *       - Message
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *               - day
 *               - time
 *             properties:
 *               message:
 *                 type: string
 *                 example: Hello world
 *               day:
 *                 type: string
 *                 example: 2026-01-20
 *               time:
 *                 type: string
 *                 example: 10:30
 *     responses:
 *       201:
 *         description: Message scheduled successfully
 *       400:
 *         description: Invalid input
 */
router.post("/schedule", validate(scheduleMessageSchema), scheduleMessage);

export default router;
