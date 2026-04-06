import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMeals } from "@/hooks/useMeals";
import { usePantry } from "@/hooks/usePantry";
import { useMenuPlan } from "@/hooks/useMenuPlan";
import { useHistory } from "@/hooks/useHistory";
import { MealSelector } from "@/components/meals/MealSelector";
import { Button } from "@/components/ui/Button";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import { format } from "date-fns";
import {
  getWeekId,
  getWeekDates,
  nextWeek,
  prevWeek,
  formatDayShort,
  formatWeekRange,
  DAY_KEYS,
  type DayKey,
} from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { MealCategory } from "@/lib/types";
import { serverTimestamp } from "firebase/firestore";

export function MenuSemanal() {
  const { user, signOut } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const weekId = getWeekId(currentDate);
  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);

  const { meals, updateMeal } = useMeals(user?.uid);
  const { availableSet } = usePantry(user?.uid);
  const { plan, setSlot, clearSlot } = useMenuPlan(user?.uid, weekId);
  const { logMeal } = useHistory(user?.uid);

  const [selectorOpen, setSelectorOpen] = useState(false);
  const [activeDay, setActiveDay] = useState<DayKey>("lun");
  const [activeSlot, setActiveSlot] = useState<"almuerzo" | "cena">("almuerzo");

  const openSelector = (day: DayKey, slot: "almuerzo" | "cena") => {
    setActiveDay(day);
    setActiveSlot(slot);
    setSelectorOpen(true);
  };

  const mealMap = useMemo(() => {
    const map = new Map<string, (typeof meals)[0]>();
    meals.forEach((m) => map.set(m.id, m));
    return map;
  }, [meals]);

  const canMake = (mealId: string | null) => {
    if (!mealId) return true;
    const meal = mealMap.get(mealId);
    if (!meal) return true;
    return (
      meal.ingredients.length === 0 ||
      meal.ingredients.every((i) => availableSet.has(i.toLowerCase()))
    );
  };

  const slotFilter: MealCategory =
    activeSlot === "almuerzo" ? "almuerzo" : "cena";

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Menú Semanal</h1>
        <button
          onClick={signOut}
          className="rounded-[6px] p-2 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
          title="Cerrar sesión"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>

      <div className="flex items-center justify-between rounded-[8px] bg-white p-2 shadow-sm">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCurrentDate(prevWeek(currentDate))}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <span className="text-sm font-medium capitalize text-foreground">
          {formatWeekRange(currentDate)}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCurrentDate(nextWeek(currentDate))}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {DAY_KEYS.map((dayKey, i) => {
          const dayPlan = plan?.days[dayKey];
          const almuerzoMeal = dayPlan?.almuerzo
            ? mealMap.get(dayPlan.almuerzo)
            : null;
          const cenaMeal = dayPlan?.cena ? mealMap.get(dayPlan.cena) : null;

          return (
            <div
              key={dayKey}
              className="rounded-[8px] border border-border bg-white p-3"
            >
              <div className="mb-2 text-[12px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                {formatDayShort(weekDates[i])}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <SlotButton
                  label="Almuerzo"
                  mealName={almuerzoMeal?.name}
                  available={canMake(dayPlan?.almuerzo ?? null)}
                  onClick={() => openSelector(dayKey, "almuerzo")}
                />
                <SlotButton
                  label="Cena"
                  mealName={cenaMeal?.name}
                  available={canMake(dayPlan?.cena ?? null)}
                  onClick={() => openSelector(dayKey, "cena")}
                />
              </div>
            </div>
          );
        })}
      </div>

      <MealSelector
        open={selectorOpen}
        onClose={() => setSelectorOpen(false)}
        onSelect={(mealId) => {
          setSlot(activeDay, activeSlot, mealId);
          const dayIndex = DAY_KEYS.indexOf(activeDay);
          const dateStr = format(weekDates[dayIndex], "yyyy-MM-dd");
          const meal = mealMap.get(mealId);
          if (meal) {
            logMeal(mealId, meal.name, dateStr, activeSlot);
            updateMeal(mealId, { lastCookedAt: serverTimestamp() as never });
          }
        }}
        onClear={() => clearSlot(activeDay, activeSlot)}
        meals={meals}
        availableSet={availableSet}
        slotFilter={slotFilter}
        currentMealId={plan?.days[activeDay]?.[activeSlot]}
      />
    </div>
  );
}

function SlotButton({
  label,
  mealName,
  available,
  onClick,
}: {
  label: string;
  mealName?: string;
  available: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-start gap-0.5 rounded-[6px] border border-dashed border-border bg-[#F8F9FA] p-2 text-left transition-all duration-150 hover:bg-muted hover:shadow-sm",
        mealName && "border-solid border-border bg-white",
      )}
    >
      <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground">
        {mealName && (
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              available ? "bg-success" : "bg-warning",
            )}
          />
        )}
        {label}
      </span>
      <span
        className={cn(
          "text-xs font-medium",
          mealName ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {mealName ?? "Elegir..."}
      </span>
    </button>
  );
}
