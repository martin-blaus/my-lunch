import { useMemo } from "react";
import type { PantryItem } from "@/lib/types";

export function useIngredients(pantryItems: PantryItem[]): string[] {
  return useMemo(
    () => pantryItems.map((i) => i.name).sort(),
    [pantryItems],
  );
}
