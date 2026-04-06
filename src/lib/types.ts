import type { Timestamp } from "firebase/firestore";
import type { DayKey } from "./utils";

export interface Meal {
  id: string;
  name: string;
  categories: MealCategory[];
  ingredients: string[];
  tags: string[];
  isFavorite: boolean;
  lastCookedAt: Timestamp | null;
  createdAt: Timestamp;
}

export type MealCategory = "almuerzo" | "cena" | "ambas";

export const MEAL_CATEGORY_LABELS: Record<MealCategory, string> = {
  almuerzo: "Almuerzo",
  cena: "Cena",
  ambas: "Ambas",
};

export interface PantryItem {
  id: string;
  name: string;
  category: IngredientCategory;
  available: boolean;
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

export interface MealHistory {
  id: string;
  mealId: string;
  mealName: string;
  date: string;
  slot: "almuerzo" | "cena";
  createdAt: Timestamp;
}
