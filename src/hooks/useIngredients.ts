import { useMemo } from "react";
import type { Meal } from "@/lib/types";

export function useIngredients(meals: Meal[]): string[] {
  return useMemo(() => {
    const set = new Set<string>();
    for (const meal of meals) {
      for (const ing of meal.ingredients) {
        if (ing) set.add(ing.trim().toLowerCase());
      }
    }
    return Array.from(set).sort();
  }, [meals]);
}
