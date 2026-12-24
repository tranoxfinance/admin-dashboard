"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { getUserTransactionsAction } from "@/actions/admin";
import { describeApiError } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import type { ActivityItem, Paginated } from "@/lib/types";
import { ServerPagination } from "@/components/server-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ActivityTable,
  activityStatusOptions,
  activityTypeOptions,
} from "../../transactions/activity-table";

export function UserTransactionsPanel({
  userId,
  canManage,
  initialData,
}: {
  userId: string;
  canManage: boolean;
  initialData: Paginated<ActivityItem>;
}) {
  const dict = useDict();
  const t = dict.transactions;
  const [items, setItems] = useState(initialData.items);
  const [total, setTotal] = useState(initialData.total);
  const [page, setPage] = useState(1);
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [isPending, startTransition] = useTransition();

  function load(filters: {
    type: string;
    status: string;
    dateFrom: string;
    dateTo: string;
    page: number;
  }) {
    startTransition(async () => {
      const result = await getUserTransactionsAction(userId, {
        type: filters.type === "all" ? undefined : filters.type,
        status: filters.status === "all" ? undefined : filters.status,
        dateFrom: filters.dateFrom
          ? new Date(filters.dateFrom).toISOString()
          : undefined,
        dateTo: filters.dateTo
          ? new Date(`${filters.dateTo}T23:59:59.999Z`).toISOString()
          : undefined,
        page: filters.page,
      });
      if (result.ok && result.data) {
        setItems(result.data.items);
        setTotal(result.data.total);
        setPage(filters.page);
      } else {
        toast.error(describeApiError(dict, result.error));
      }
    });
  }

  function applyFilters() {
    load({ type, status, dateFrom, dateTo, page: 1 });
  }

  function resetFilters() {
    setType("all");
    setStatus("all");
    setDateFrom("");
    setDateTo("");
    load({ type: "all", status: "all", dateFrom: "", dateTo: "", page: 1 });
  }

  function goToPage(target: number) {
    load({ type, status, dateFrom, dateTo, page: target });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={type} onValueChange={(value) => value && setType(value)}>
          <SelectTrigger className="w-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.filterAllTypes}</SelectItem>
            {activityTypeOptions(dict).map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(value) => value && setStatus(value)}
        >
          <SelectTrigger className="w-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.filterAllStatuses}</SelectItem>
            {activityStatusOptions(dict).map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="date"
          value={dateFrom}
          onChange={(event) => setDateFrom(event.target.value)}
          className="h-9 w-date-field"
        />
        <span className="text-sm text-muted-foreground">
          {dict.common.dateRangeTo}
        </span>
        <Input
          type="date"
          value={dateTo}
          onChange={(event) => setDateTo(event.target.value)}
          className="h-9 w-date-field"
        />
        <Button size="sm" disabled={isPending} onClick={applyFilters}>
          {dict.common.apply}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={resetFilters}
        >
          {t.filterReset}
        </Button>
      </div>
      <ActivityTable data={items} canManage={canManage} serverPaged />
      <ServerPagination
        dict={dict}
        page={page}
        total={total}
        onPageChange={goToPage}
        disabled={isPending}
      />
    </div>
  );
}
