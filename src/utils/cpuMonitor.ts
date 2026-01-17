import os from "node:os";

type CpuSnapshot = {
  idle: number;
  total: number;
};

function getCpuSnapshot(): CpuSnapshot {
  const cpus = os.cpus();

  let idle = 0;
  let total = 0;

  for (const cpu of cpus) {
    for (const type in cpu.times) {
      total += cpu.times[type as keyof typeof cpu.times];
    }
    idle += cpu.times.idle;
  }

  return { idle, total };
}

export function startCpuMonitor(thresholdPercent = 70, intervalMs = 5000) {
  let previous = getCpuSnapshot();

  setInterval(() => {
    const current = getCpuSnapshot();

    const idleDiff = current.idle - previous.idle;
    const totalDiff = current.total - previous.total;

    const cpuUsage = 100 - Math.round((idleDiff / totalDiff) * 100);

    console.log(`[CPU] Usage: ${cpuUsage}%`);

    if (cpuUsage >= thresholdPercent) {
      console.error(
        `[CPU] Threshold exceeded (${cpuUsage}%). Restarting process...`,
      );

      process.exit(1);
    }

    previous = current;
  }, intervalMs);
}
