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
import type { PantryItem, IngredientCategory, MealIngredient, Unit } from "@/lib/types";

export function usePantry(userId: string | undefined) {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const q = query(
      collection(db, "users", userId, "pantry"),
      orderBy("name"),
    );
    return onSnapshot(q, (snap) => {
      setItems(
        snap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as PantryItem,
        ),
      );
      setLoading(false);
    });
  }, [userId]);

  const addItem = useCallback(
    (name: string, category: IngredientCategory, amount: number, unit: Unit) => {
      if (!userId) return;
      return addDoc(collection(db, "users", userId, "pantry"), {
        name: name.trim().toLowerCase(),
        category,
        amount,
        unit,
        updatedAt: serverTimestamp(),
      });
    },
    [userId],
  );

  const adjustAmount = useCallback(
    (itemId: string, delta: number) => {
      if (!userId) return;
      const item = items.find((i) => i.id === itemId);
      if (!item) return;
      const newAmount = Math.max(0, item.amount + delta);
      return updateDoc(doc(db, "users", userId, "pantry", itemId), {
        amount: newAmount,
        updatedAt: serverTimestamp(),
      });
    },
    [userId, items],
  );

  const setAmount = useCallback(
    (itemId: string, amount: number) => {
      if (!userId) return;
      return updateDoc(doc(db, "users", userId, "pantry", itemId), {
        amount: Math.max(0, amount),
        updatedAt: serverTimestamp(),
      });
    },
    [userId],
  );

  const deleteItem = useCallback(
    (itemId: string) => {
      if (!userId) return;
      return deleteDoc(doc(db, "users", userId, "pantry", itemId));
    },
    [userId],
  );

  const deductIngredients = useCallback(
    (ingredients: MealIngredient[]) => {
      if (!userId) return;
      const promises: Promise<void>[] = [];
      for (const ing of ingredients) {
        if (!ing.amount) continue;
        const pantryItem = items.find((i) => i.name === ing.name);
        if (!pantryItem) continue;
        const newAmount = Math.max(0, pantryItem.amount - ing.amount);
        promises.push(
          updateDoc(doc(db, "users", userId, "pantry", pantryItem.id), {
            amount: newAmount,
            updatedAt: serverTimestamp(),
          }) as Promise<void>,
        );
      }
      return Promise.all(promises);
    },
    [userId, items],
  );

  const availableSet = new Set(
    items.filter((i) => i.amount > 0).map((i) => i.name),
  );

  return {
    items,
    loading,
    addItem,
    adjustAmount,
    setAmount,
    deleteItem,
    deductIngredients,
    availableSet,
  };
}
