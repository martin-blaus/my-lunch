import type { Meal } from "@/lib/types";
import { MEAL_CATEGORY_LABELS } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Heart, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MealCardProps {
  meal: Meal;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}

export function MealCard({
  meal,
  onEdit,
  onDelete,
  onToggleFavorite,
}: MealCardProps) {
  return (
    <div className="rounded-[8px] border border-border bg-white p-5 transition-shadow duration-150 hover:shadow-[0_1px_3px_rgba(0,0,0,0.08),0_4px_16px_rgba(0,0,0,0.06)]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-tight text-foreground">{meal.name}</h3>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {meal.categories.map((c) => (
              <Badge key={c} variant="secondary" className="text-[10px]">
                {MEAL_CATEGORY_LABELS[c]}
              </Badge>
            ))}
            {meal.tags.map((t) => (
              <Badge key={t} variant="outline" className="text-[10px]">
                {t}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <button onClick={onToggleFavorite} className="rounded-[6px] p-1.5 transition-colors duration-150 hover:bg-muted">
            <Heart
              className={cn(
                "h-4 w-4",
                meal.isFavorite
                  ? "fill-red-500 text-red-500"
                  : "text-muted-foreground",
              )}
            />
          </button>
          <button onClick={onEdit} className="rounded-[6px] p-1.5 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={onDelete} className="rounded-[6px] p-1.5 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      {meal.ingredients.length > 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          {meal.ingredients.join(", ")}
        </p>
      )}
    </div>
  );
}
