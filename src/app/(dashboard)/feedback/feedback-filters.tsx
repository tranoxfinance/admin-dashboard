"use client";

import type { Dict } from "@/lib/i18n";
import type { FeedbackCategory } from "@/lib/types";
import { useDict } from "@/components/i18n-provider";
import { ALL_FILTER, UrlFilterSelect } from "@/components/url-filter-select";

export const FEEDBACK_CATEGORIES = [
  "idea",
  "problem",
  "praise",
  "other",
] as const satisfies readonly FeedbackCategory[];

export function feedbackCategoryLabel(
  dict: Dict,
  category: FeedbackCategory,
): string {
  const t = dict.feedback;
  switch (category) {
    case "idea":
      return t.categoryIdea;
    case "problem":
      return t.categoryProblem;
    case "praise":
      return t.categoryPraise;
    default:
      return t.categoryOther;
  }
}

export function FeedbackFilters({ ratings }: { ratings: string[] }) {
  const dict = useDict();
  const t = dict.feedback;
  return (
    <>
      <UrlFilterSelect
        paramName="rating"
        label={t.colRating}
        options={[
          { value: ALL_FILTER, label: t.filterAllRatings },
          ...[...ratings].reverse().map((rating) => ({
            value: rating,
            label: t.filterRating(Number(rating)),
          })),
        ]}
      />
      <UrlFilterSelect
        paramName="category"
        label={t.colType}
        options={[
          { value: ALL_FILTER, label: t.filterAllTypes },
          ...FEEDBACK_CATEGORIES.map((category) => ({
            value: category,
            label: feedbackCategoryLabel(dict, category),
          })),
        ]}
      />
      <UrlFilterSelect
        paramName="status"
        label={dict.common.status}
        options={[
          { value: ALL_FILTER, label: t.filterAllStatuses },
          { value: "unread", label: t.filterUnread },
        ]}
      />
    </>
  );
}
