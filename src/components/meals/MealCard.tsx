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
    <div className="rounded-(--radius) border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-tight">{meal.name}</h3>
          <div className="mt-1 flex flex-wrap gap-1">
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
          <button onClick={onToggleFavorite} className="p-1.5">
            <Heart
              className={cn(
                "h-4 w-4",
                meal.isFavorite
                  ? "fill-red-500 text-red-500"
                  : "text-muted-foreground",
              )}
            />
          </button>
          <button onClick={onEdit} className="p-1.5 text-muted-foreground hover:text-foreground">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={onDelete} className="p-1.5 text-muted-foreground hover:text-destructive">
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
