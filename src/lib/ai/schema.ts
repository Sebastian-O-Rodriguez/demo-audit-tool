import { z } from "zod";

const gapItemSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  severity: z.enum(["high", "medium", "low"]),
  category: z.string().min(1),
});

const quickWinItemSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  estimatedImpact: z.string().min(1),
  effort: z.enum(["low", "medium", "high"]),
});

const impactItemSchema = z.object({
  area: z.string().min(1),
  currentState: z.string().min(1),
  potentialState: z.string().min(1),
  metric: z.string().min(1),
});

const systemRecommendationSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  components: z.array(z.string().min(1)).min(1),
  estimatedTimeline: z.string().min(1),
  priority: z.enum(["high", "medium", "low"]),
});

export const auditOutputSchema = z.object({
  gaps: z.array(gapItemSchema).min(1).max(5),
  quickWins: z.array(quickWinItemSchema).min(1).max(5),
  impacts: z.array(impactItemSchema).min(1).max(5),
  systemRecommendation: systemRecommendationSchema,
});
