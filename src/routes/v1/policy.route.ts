import { Router } from "express";
import {
  searchPolicy,
  aggregatePolicy,
} from "../../controllers/policy.controller";
import { validate } from "../../middlewares/zod.middleware";
import {
  searchPolicySchema,
  aggregatePolicySchema,
} from "../../validators/policy.zod";

const router = Router();

/**
 * @swagger
 * /policy/search:
 *   get:
 *     summary: Search policies by username
 *     tags:
 *       - Policy
 *     parameters:
 *       - in: query
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *           example: Lura
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Paginated list of policies
 *       400:
 *         description: Validation error
 */
router.get("/search", validate(searchPolicySchema), searchPolicy);

/**
 * @swagger
 * /policy/aggregate:
 *   get:
 *     summary: Get aggregated policy count by user
 *     tags:
 *       - Policy
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Aggregated policy data
 */
router.get("/aggregate", validate(aggregatePolicySchema), aggregatePolicy);

export default router;
