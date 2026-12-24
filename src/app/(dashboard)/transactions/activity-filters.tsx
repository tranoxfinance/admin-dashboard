"use client";

import { useDict } from "@/components/i18n-provider";
import { ALL_FILTER, UrlFilterSelect } from "@/components/url-filter-select";
import { activityStatusOptions, activityTypeOptions } from "./activity-table";

export function ActivityFilters({ showStatus = true }: { showStatus?: boolean }) {
  const dict = useDict();
  const t = dict.transactions;
  return (
    <>
      <UrlFilterSelect
        paramName="type"
        label={t.colType}
        options={[
          { value: ALL_FILTER, label: t.filterAllTypes },
          ...activityTypeOptions(dict),
        ]}
      />
      {showStatus ? (
        <UrlFilterSelect
          paramName="status"
          label={dict.common.status}
          options={[
            { value: ALL_FILTER, label: t.filterAllStatuses },
            ...activityStatusOptions(dict),
          ]}
        />
      ) : null}
    </>
  );
}
