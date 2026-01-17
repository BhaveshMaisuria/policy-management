import "dotenv/config";
import app from "./app";
import { connectDB } from "./config/mongo";
import { redis } from "./config/redis";
import "./workers/message.worker";
import { startCpuMonitor } from "./utils/cpuMonitor";

const PORT = process.env.PORT || 4000;

startCpuMonitor(
  Number(process.env.CPU_THRESHOLD) || 70,
  Number(process.env.INTERVAL_CPU_MONITOR) || 5000,
);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

process.on("SIGTERM", async () => {
  await redis.quit();
  process.exit(0);
});
