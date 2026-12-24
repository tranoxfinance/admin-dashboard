"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Tabs } from "@/components/ui/tabs";

export function UrlTabs({
  defaultValue,
  paramName = "view",
  className,
  children,
}: {
  defaultValue: string;
  paramName?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = searchParams.get(paramName) ?? defaultValue;

  function change(next: unknown) {
    if (typeof next !== "string" || next === value) {
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    params.set(paramName, next);
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
  }

  return (
    <Tabs value={value} onValueChange={change} className={className}>
      {children}
    </Tabs>
  );
}
