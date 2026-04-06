import { useState, useMemo } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Search, Sparkles, Heart } from "lucide-react";
import type { Meal, MealCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MealSelectorProps {
  open: boolean;
  onClose: () => void;
  onSelect: (mealId: string) => void;
  onClear: () => void;
  meals: Meal[];
  availableSet: Set<string>;
  slotFilter?: MealCategory;
  currentMealId?: string | null;
}

export function MealSelector({
  open,
  onClose,
  onSelect,
  onClear,
  meals,
  availableSet,
  slotFilter,
  currentMealId,
}: MealSelectorProps) {
  const [search, setSearch] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const canMakeWithPantry = (meal: Meal) =>
    meal.ingredients.length === 0 ||
    meal.ingredients.every((i) => availableSet.has(i.toLowerCase()));

  const filtered = useMemo(() => {
    let result = meals;

    if (slotFilter && slotFilter !== "ambas") {
      result = result.filter(
        (m) => m.categories.includes(slotFilter) || m.categories.includes("ambas"),
      );
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.ingredients.some((i) => i.includes(q)),
      );
    }

    if (onlyAvailable) {
      result = result.filter(canMakeWithPantry);
    }

    return result.sort((a, b) => {
      if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [meals, search, onlyAvailable, slotFilter, availableSet]);

  return (
    <Dialog open={open} onClose={onClose} title="Elegir comida">
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar..."
            className="pl-9"
            autoFocus
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={onlyAvailable ? "primary" : "secondary"}
            onClick={() => setOnlyAvailable(!onlyAvailable)}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Sugerir
          </Button>
          {currentMealId && (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                onClear();
                onClose();
              }}
            >
              Quitar
            </Button>
          )}
        </div>

        <div className="flex max-h-[60vh] flex-col gap-1 overflow-y-auto">
          {filtered.map((meal) => {
            const available = canMakeWithPantry(meal);
            return (
              <button
                key={meal.id}
                onClick={() => {
                  onSelect(meal.id);
                  onClose();
                }}
                className={cn(
                  "flex items-center gap-3 rounded-[6px] border border-border bg-white px-3 py-2.5 text-left transition-all duration-150 hover:bg-[#F8F9FA] hover:shadow-sm",
                  meal.id === currentMealId && "border-primary bg-[#EFF6FF]",
                )}
              >
                <span
                  className={cn(
                    "h-2.5 w-2.5 shrink-0 rounded-full",
                    available ? "bg-success" : "bg-warning",
                  )}
                />
                <div className="min-w-0 flex-1">
                  <span className="text-sm font-medium text-foreground">{meal.name}</span>
                  {meal.ingredients.length > 0 && (
                    <p className="truncate text-xs text-muted-foreground">
                      {meal.ingredients.join(", ")}
                    </p>
                  )}
                </div>
                {meal.isFavorite && (
                  <Heart className="h-3.5 w-3.5 shrink-0 fill-red-500 text-red-500" />
                )}
                {meal.tags.length > 0 && (
                  <div className="hidden shrink-0 gap-1 sm:flex">
                    {meal.tags.slice(0, 2).map((t) => (
                      <Badge key={t} variant="outline" className="text-[10px]">
                        {t}
                      </Badge>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No se encontraron comidas
            </p>
          )}
        </div>
      </div>
    </Dialog>
  );
}
