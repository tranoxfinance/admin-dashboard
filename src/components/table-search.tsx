"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useDict } from "@/components/i18n-provider";
import { Input } from "@/components/ui/input";
import { SEARCH_DEBOUNCE_MS } from "@/lib/pagination";

export function TableSearch({
  placeholder,
  paramName = "q",
}: {
  placeholder?: string;
  paramName?: string;
}) {
  const dict = useDict();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const committed = searchParams.get(paramName) ?? "";
  const [value, setValue] = useState(committed);
  const lastCommitted = useRef(committed);

  useEffect(() => {
    if (committed !== lastCommitted.current) {
      lastCommitted.current = committed;
      setValue(committed);
    }
  }, [committed]);

  useEffect(() => {
    const next = value.trim();
    if (next === lastCommitted.current) {
      return;
    }
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("page");
      if (next) {
        params.set(paramName, next);
      } else {
        params.delete(paramName);
      }
      lastCommitted.current = next;
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, paramName, pathname, router, searchParams]);

  const label = placeholder ?? dict.common.search;

  return (
    <div className="relative w-full max-w-xs">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={label}
        aria-label={label}
        className="pr-8 pl-8"
      />
      {value ? (
        <button
          type="button"
          onClick={() => setValue("")}
          aria-label={dict.common.clearSearch}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
