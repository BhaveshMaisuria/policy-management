import { z } from "zod";

export const searchPolicySchema = z.object({
  query: z.object({
    username: z.string().min(1),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(50).default(10),
  }),
});

export const aggregatePolicySchema = z.object({
  query: z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(50).default(10),
  }),
});
