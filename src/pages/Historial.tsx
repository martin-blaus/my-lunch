import { useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useHistory } from "@/hooks/useHistory";
import { EmptyState } from "@/components/ui/EmptyState";
import { BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Historial() {
  const { user } = useAuth();
  const { entries } = useHistory(user?.uid);

  const stats = useMemo(() => {
    const mealCounts = new Map<string, { name: string; count: number; lastDate: string }>();

    for (const entry of entries) {
      const existing = mealCounts.get(entry.mealId);
      if (existing) {
        existing.count++;
        if (entry.date > existing.lastDate) existing.lastDate = entry.date;
      } else {
        mealCounts.set(entry.mealId, {
          name: entry.mealName,
          count: 1,
          lastDate: entry.date,
        });
      }
    }

    const topMeals = Array.from(mealCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const maxCount = topMeals[0]?.count ?? 1;

    const slotCounts = { almuerzo: 0, cena: 0 };
    for (const entry of entries) {
      slotCounts[entry.slot]++;
    }

    return { topMeals, maxCount, slotCounts, total: entries.length };
  }, [entries]);

  const recentEntries = entries.slice(0, 20);

  if (entries.length === 0) {
    return (
      <div className="p-4">
        <h1 className="mb-4 text-xl font-bold text-foreground">Historial</h1>
        <EmptyState
          icon={<BarChart3 className="h-12 w-12" />}
          title="Sin historial"
          description="El historial se llena automáticamente cuando planificás tus comidas"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      <h1 className="text-xl font-bold text-foreground">Historial</h1>

      <div className="grid grid-cols-3 gap-2">
        <StatCard label="Total" value={stats.total} />
        <StatCard label="Almuerzos" value={stats.slotCounts.almuerzo} />
        <StatCard label="Cenas" value={stats.slotCounts.cena} />
      </div>

      {stats.topMeals.length > 0 && (
        <div>
          <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
            Más cocinadas
          </h2>
          <div className="flex flex-col gap-2">
            {stats.topMeals.map((meal) => (
              <div key={meal.name} className="flex items-center gap-3">
                <span className="w-24 truncate text-xs font-medium text-foreground">
                  {meal.name}
                </span>
                <div className="flex-1">
                  <div
                    className="h-6 rounded-[6px] bg-primary-subtle"
                    style={{
                      width: `${(meal.count / stats.maxCount) * 100}%`,
                      minWidth: "1.5rem",
                    }}
                  >
                    <div
                      className="flex h-full items-center justify-end rounded-[6px] bg-primary px-2 text-[10px] font-bold text-primary-foreground"
                      style={{ width: "100%" }}
                    >
                      {meal.count}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
          Recientes
        </h2>
        <div className="flex flex-col gap-1">
          {recentEntries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center gap-3 rounded-[6px] border border-border bg-white px-3 py-2 transition-colors duration-150 hover:bg-background"
            >
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                  entry.slot === "almuerzo"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-indigo-50 text-indigo-700",
                )}
              >
                {entry.slot === "almuerzo" ? "ALM" : "CEN"}
              </span>
              <span className="flex-1 text-sm font-medium text-foreground">
                {entry.mealName}
              </span>
              <span className="text-xs text-muted-foreground">
                {entry.date}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[8px] border border-border bg-white p-3 text-center shadow-sm">
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
