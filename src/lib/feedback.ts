import type { FeedbackCategory } from "@/lib/types";

export const FEEDBACK_CATEGORIES = [
  "idea",
  "problem",
  "praise",
  "other",
] as const satisfies readonly FeedbackCategory[];

export const FEEDBACK_RATINGS = ["1", "2", "3", "4", "5"];

export function isFeedbackCategory(value: string): value is FeedbackCategory {
  return (FEEDBACK_CATEGORIES as readonly string[]).includes(value);
}
