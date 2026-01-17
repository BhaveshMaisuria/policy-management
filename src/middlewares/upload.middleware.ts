import multer from "multer";
import path from "node:path";
import { NextFunction, Request, Response } from "express";

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req: Request, file: Express.Multer.File, cb: any) => {
    cb(null, `${Date.now()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: any) => {
  const allowed = [".csv", ".xlsx"];
  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowed.includes(ext)) {
    return cb(new Error("Only CSV or XLSX files are allowed"));
  }

  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

export const requireFile = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.file) {
    return res.status(400).json({ message: "File is required" });
  }
  next();
};
