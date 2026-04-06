import type { Timestamp } from "firebase/firestore";
import type { DayKey } from "./utils";

export const UNITS = ["g", "kg", "ml", "l", "unidades", "tazas", "cucharadas"] as const;
export type Unit = (typeof UNITS)[number];

export interface MealIngredient {
  name: string;
  amount?: number;
  unit?: Unit;
}

export interface Meal {
  id: string;
  name: string;
  ingredients: MealIngredient[];
  tags: string[];
  isFavorite: boolean;
  lastCookedAt: Timestamp | null;
  createdAt: Timestamp;
}

export interface PantryItem {
  id: string;
  name: string;
  category: IngredientCategory;
  amount: number;
  unit: Unit;
  updatedAt: Timestamp;
}

export type IngredientCategory =
  | "verduras"
  | "lacteos"
  | "carnes"
  | "granos"
  | "condimentos"
  | "otros";

export const INGREDIENT_CATEGORIES: {
  value: IngredientCategory;
  label: string;
}[] = [
  { value: "verduras", label: "Verduras" },
  { value: "lacteos", label: "Lácteos" },
  { value: "carnes", label: "Carnes" },
  { value: "granos", label: "Granos" },
  { value: "condimentos", label: "Condimentos" },
  { value: "otros", label: "Otros" },
];

export interface DayPlan {
  almuerzo: string | null;
  cena: string | null;
}

export interface MenuPlan {
  id: string;
  days: Record<DayKey, DayPlan>;
}

export interface ShoppingItem {
  name: string;
  checked: boolean;
}

export interface ShoppingList {
  id: string;
  weekId: string;
  items: ShoppingItem[];
  createdAt: Timestamp;
}
