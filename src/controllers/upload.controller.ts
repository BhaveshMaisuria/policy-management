import { Worker } from "node:worker_threads";
import path from "node:path";
import { Request, Response } from "express";

export const uploadCSV = (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: "CSV file is required" });
  }

  const workerPath = path.resolve(__dirname, "../workers/csv.worker.js");

  const worker = new Worker(workerPath, {
    workerData: { filePath: req.file.path },
  });

  worker.on("message", (msg) => res.json(msg));
  worker.on("error", (err) => {
    console.error("Worker error:", err);
    res.status(500).json({ message: "CSV processing failed" });
  });
};
