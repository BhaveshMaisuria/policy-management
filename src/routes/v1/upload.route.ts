import { Router } from "express";
import multer from "multer";
import { uploadCSV } from "../../controllers/upload.controller";
import { requireFile } from "../../middlewares/upload.middleware";

const router = Router();
const upload = multer({ dest: "uploads/" });

/**
 * @swagger
 * /upload:
 *   post:
 *     summary: Upload CSV file and ingest data into MongoDB
 *     tags:
 *       - Upload
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: File processed successfully
 *       500:
 *         description: Server error
 */
router.post("/", upload.single("file"), requireFile, uploadCSV);

export default router;
