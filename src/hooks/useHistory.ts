import { useState, useEffect, useCallback } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { MealHistory } from "@/lib/types";

export function useHistory(userId: string | undefined) {
  const [entries, setEntries] = useState<MealHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const q = query(
      collection(db, "users", userId, "history"),
      orderBy("date", "desc"),
    );
    return onSnapshot(q, (snap) => {
      setEntries(
        snap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as MealHistory,
        ),
      );
      setLoading(false);
    });
  }, [userId]);

  const logMeal = useCallback(
    (mealId: string, mealName: string, date: string, slot: "almuerzo" | "cena") => {
      if (!userId) return;
      return addDoc(collection(db, "users", userId, "history"), {
        mealId,
        mealName,
        date,
        slot,
        createdAt: serverTimestamp(),
      });
    },
    [userId],
  );

  return { entries, loading, logMeal };
}
