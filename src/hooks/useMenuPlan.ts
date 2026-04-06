import { useState, useEffect, useCallback } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { MenuPlan, DayPlan } from "@/lib/types";
import type { DayKey } from "@/lib/utils";
import { DAY_KEYS } from "@/lib/utils";

function emptyDays(): Record<DayKey, DayPlan> {
  const days = {} as Record<DayKey, DayPlan>;
  for (const k of DAY_KEYS) {
    days[k] = { almuerzo: null, cena: null };
  }
  return days;
}

export function useMenuPlan(userId: string | undefined, weekId: string) {
  const [plan, setPlan] = useState<MenuPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const ref = doc(db, "users", userId, "menuPlans", weekId);
    return onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setPlan({ id: snap.id, ...snap.data() } as MenuPlan);
      } else {
        setPlan({ id: weekId, days: emptyDays() });
      }
      setLoading(false);
    });
  }, [userId, weekId]);

  const setSlot = useCallback(
    (day: DayKey, slot: "almuerzo" | "cena", mealId: string | null) => {
      if (!userId || !plan) return;
      const updatedDays = {
        ...plan.days,
        [day]: { ...plan.days[day], [slot]: mealId },
      };
      return setDoc(
        doc(db, "users", userId, "menuPlans", weekId),
        { days: updatedDays },
        { merge: true },
      );
    },
    [userId, weekId, plan],
  );

  const clearSlot = useCallback(
    (day: DayKey, slot: "almuerzo" | "cena") => setSlot(day, slot, null),
    [setSlot],
  );

  return { plan, loading, setSlot, clearSlot };
}
