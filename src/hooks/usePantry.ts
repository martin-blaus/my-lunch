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
import type { PantryItem, IngredientCategory } from "@/lib/types";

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
    (name: string, category: IngredientCategory) => {
      if (!userId) return;
      return addDoc(collection(db, "users", userId, "pantry"), {
        name: name.trim().toLowerCase(),
        category,
        available: true,
        updatedAt: serverTimestamp(),
      });
    },
    [userId],
  );

  const toggleAvailable = useCallback(
    (item: PantryItem) => {
      if (!userId) return;
      return updateDoc(doc(db, "users", userId, "pantry", item.id), {
        available: !item.available,
        updatedAt: serverTimestamp(),
      });
    },
    [userId],
  );

  const updateItem = useCallback(
    (itemId: string, data: Partial<Omit<PantryItem, "id">>) => {
      if (!userId) return;
      return updateDoc(doc(db, "users", userId, "pantry", itemId), {
        ...data,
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

  const markManyAvailable = useCallback(
    (names: string[]) => {
      if (!userId) return;
      const normalized = names.map((n) => n.trim().toLowerCase());
      const promises = items
        .filter((i) => normalized.includes(i.name) && !i.available)
        .map((i) =>
          updateDoc(doc(db, "users", userId, "pantry", i.id), {
            available: true,
            updatedAt: serverTimestamp(),
          }),
        );
      return Promise.all(promises);
    },
    [userId, items],
  );

  const availableSet = new Set(
    items.filter((i) => i.available).map((i) => i.name),
  );

  return {
    items,
    loading,
    addItem,
    toggleAvailable,
    updateItem,
    deleteItem,
    markManyAvailable,
    availableSet,
  };
}
