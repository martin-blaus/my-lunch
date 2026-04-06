import { cn } from "@/lib/utils";
import type { SelectHTMLAttributes } from "react";

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "flex h-10 w-full rounded-[6px] border border-border bg-white px-3 py-2 text-sm transition-all duration-150 focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/12",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
