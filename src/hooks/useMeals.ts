import { useState, useEffect, useCallback } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Meal, MealCategory } from "@/lib/types";

export function useMeals(userId: string | undefined) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const q = query(
      collection(db, "users", userId, "meals"),
      orderBy("createdAt", "desc"),
    );
    return onSnapshot(q, (snap) => {
      setMeals(
        snap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as Meal,
        ),
      );
      setLoading(false);
    });
  }, [userId]);

  const addMeal = useCallback(
    (data: {
      name: string;
      categories: MealCategory[];
      ingredients: string[];
      tags: string[];
    }) => {
      if (!userId) return;
      return addDoc(collection(db, "users", userId, "meals"), {
        ...data,
        isFavorite: false,
        lastCookedAt: null,
        createdAt: serverTimestamp(),
      });
    },
    [userId],
  );

  const updateMeal = useCallback(
    (mealId: string, data: Partial<Omit<Meal, "id">>) => {
      if (!userId) return;
      return updateDoc(doc(db, "users", userId, "meals", mealId), data);
    },
    [userId],
  );

  const deleteMeal = useCallback(
    (mealId: string) => {
      if (!userId) return;
      return deleteDoc(doc(db, "users", userId, "meals", mealId));
    },
    [userId],
  );

  const toggleFavorite = useCallback(
    (meal: Meal) => {
      if (!userId) return;
      return updateDoc(doc(db, "users", userId, "meals", meal.id), {
        isFavorite: !meal.isFavorite,
      });
    },
    [userId],
  );

  return { meals, loading, addMeal, updateMeal, deleteMeal, toggleFavorite };
}
