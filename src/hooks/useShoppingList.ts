import { useState, useEffect, useCallback } from "react";
import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { ShoppingList, ShoppingItem, MenuPlan, Meal } from "@/lib/types";

export function useShoppingList(
  userId: string | undefined,
  weekId: string,
) {
  const [list, setList] = useState<ShoppingList | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const ref = doc(db, "users", userId, "shoppingLists", weekId);
    return onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setList({ id: snap.id, ...snap.data() } as ShoppingList);
      } else {
        setList(null);
      }
      setLoading(false);
    });
  }, [userId, weekId]);

  const generateList = useCallback(
    (plan: MenuPlan, meals: Meal[], availableSet: Set<string>) => {
      if (!userId) return;

      const neededIngredients = new Set<string>();
      for (const day of Object.values(plan.days)) {
        for (const mealId of [day.almuerzo, day.cena]) {
          if (!mealId) continue;
          const meal = meals.find((m) => m.id === mealId);
          if (!meal) continue;
          for (const ing of meal.ingredients) {
            if (!availableSet.has(ing.toLowerCase())) {
              neededIngredients.add(ing.toLowerCase());
            }
          }
        }
      }

      const items: ShoppingItem[] = Array.from(neededIngredients)
        .sort()
        .map((name) => ({ name, checked: false }));

      return setDoc(doc(db, "users", userId, "shoppingLists", weekId), {
        weekId,
        items,
        createdAt: serverTimestamp(),
      });
    },
    [userId, weekId],
  );

  const toggleItem = useCallback(
    (index: number) => {
      if (!userId || !list) return;
      const updated = [...list.items];
      updated[index] = { ...updated[index], checked: !updated[index].checked };
      return setDoc(
        doc(db, "users", userId, "shoppingLists", weekId),
        { items: updated },
        { merge: true },
      );
    },
    [userId, weekId, list],
  );

  const addItem = useCallback(
    (name: string) => {
      if (!userId || !list) return;
      const updated = [
        ...list.items,
        { name: name.trim().toLowerCase(), checked: false },
      ];
      return setDoc(
        doc(db, "users", userId, "shoppingLists", weekId),
        { items: updated },
        { merge: true },
      );
    },
    [userId, weekId, list],
  );

  const removeItem = useCallback(
    (index: number) => {
      if (!userId || !list) return;
      const updated = list.items.filter((_, i) => i !== index);
      return setDoc(
        doc(db, "users", userId, "shoppingLists", weekId),
        { items: updated },
        { merge: true },
      );
    },
    [userId, weekId, list],
  );

  return { list, loading, generateList, toggleItem, addItem, removeItem };
}
