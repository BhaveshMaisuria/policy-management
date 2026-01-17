import { Request, Response } from "express";
import { PipelineStage } from "mongoose";
import { redis } from "../config/redis";
import userModel from "../models/user.model";
import policyModel from "../models/policy.model";

export const searchPolicy = async (req: Request, res: Response) => {
  try {
    const username = (req.query.username as string) || "";
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const cacheKey = `policy:search:${username}:${page}:${limit}`;

    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }
    const users = await userModel.find({
      firstName: { $regex: `^${username}`, $options: "i" },
    });

    if (!users.length) {
      return res.status(404).json({ message: "User not found" });
    }

    const userIds = users.map((u) => u._id);
    const skip = (page - 1) * limit;

    const [policies, total] = await Promise.all([
      policyModel
        .find({ userId: { $in: userIds } })
        .select(
          "policy_number policy_start_date policy_end_date categoryId companyId userId",
        )
        .populate([
          { path: "categoryId", select: "category_name" },
          { path: "companyId", select: "company_name" },
          { path: "userId", select: "firstName email" },
        ])
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      policyModel.countDocuments({ userId: { $in: userIds } }),
    ]);

    const response = {
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      data: policies,
    };

    await redis.set(cacheKey, JSON.stringify(response), "EX", 30);

    res.json(response);
  } catch (error) {
    console.error("Error searching policies:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const aggregatePolicy = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const cacheKey = `v1:policy:aggregate:${page}:${limit}`;

    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const pipeline: PipelineStage[] = [
      {
        $group: {
          _id: "$userId",
          totalPolicies: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          userName: "$user.firstName",
          email: "$user.email",
          totalPolicies: 1,
        },
      },
      { $sort: { totalPolicies: -1 } },
      {
        $facet: {
          metadata: [{ $count: "totalUsers" }],
          data: [{ $skip: skip }, { $limit: limit }],
        },
      },
    ];

    const result = await policyModel.aggregate(pipeline);

    const totalUsers = result[0]?.metadata[0]?.totalUsers || 0;
    const data = result[0]?.data || [];

    const response = {
      meta: {
        page,
        limit,
        totalUsers,
        totalPages: Math.ceil(totalUsers / limit),
      },
      data,
    };

    await redis.set(cacheKey, JSON.stringify(response), "EX", 10);

    res.json(response);
  } catch (err) {
    console.error("Aggregation error:", err);
    res.status(500).json({ message: "Failed to aggregate policies" });
  }
};
