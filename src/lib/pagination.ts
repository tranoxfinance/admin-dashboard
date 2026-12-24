export const PAGE_SIZE = 10;
export const TOP_TRANSACTIONS_LIMIT = 5;
export const TOP_BREAKDOWN_ITEMS = 6;
export const RECENT_AUDIT_LOGS_LIMIT = 20;
export const MAX_PAGE_SIZE = 100;
export const PAGINATION_SIBLINGS = 1;

export function parsePage(value: string | undefined): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function pageCountFor(total: number, pageSize = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function paginationQuery(
  page: number,
  pageSize = PAGE_SIZE,
): URLSearchParams {
  return new URLSearchParams({ page: String(page), limit: String(pageSize) });
}

export function hrefWith(
  pathname: string,
  current: Record<string, string | undefined>,
  changes: Record<string, string | number | undefined | null>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    if (value) params.set(key, value);
  }
  const resetsPage = Object.keys(changes).some((key) => key !== "page");
  if (resetsPage) params.delete("page");
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === null || value === "" || value === "all") {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
  }
  if (params.get("page") === "1") params.delete("page");
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
export const SEARCH_DEBOUNCE_MS = 350;
