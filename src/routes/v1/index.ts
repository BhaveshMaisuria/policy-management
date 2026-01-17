import { Router } from "express";
import uploadRoutes from "./upload.route";
import policyRoutes from "./policy.route";
import messageRoutes from "./message.route";

const router = Router();

router.use("/upload", uploadRoutes);
router.use("/policy", policyRoutes);
router.use("/message", messageRoutes);

export default router;
