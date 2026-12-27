"use client";

import { FEEDBACK_CATEGORIES, FEEDBACK_RATINGS } from "@/lib/feedback";
import type { Dict } from "@/lib/i18n";
import type { FeedbackCategory } from "@/lib/types";
import { useDict } from "@/components/i18n-provider";
import { ALL_FILTER, UrlFilterSelect } from "@/components/url-filter-select";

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

export function FeedbackFilters() {
  const dict = useDict();
  const t = dict.feedback;
  return (
    <>
      <UrlFilterSelect
        paramName="rating"
        label={t.colRating}
        options={[
          { value: ALL_FILTER, label: t.filterAllRatings },
          ...[...FEEDBACK_RATINGS].reverse().map((rating) => ({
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
