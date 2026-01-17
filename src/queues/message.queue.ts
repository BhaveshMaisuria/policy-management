import { Queue } from 'bullmq';
import { redis } from '../config/redis';

export const messageQueue = new Queue('messageQueue', {
  connection: redis as any
});
