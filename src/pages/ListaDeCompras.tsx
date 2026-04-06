import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMeals } from "@/hooks/useMeals";
import { usePantry } from "@/hooks/usePantry";
import { useMenuPlan } from "@/hooks/useMenuPlan";
import { useShoppingList } from "@/hooks/useShoppingList";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  ShoppingCart,
  RefreshCw,
  Plus,
  Trash2,
  PackageCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  getWeekId,
  nextWeek,
  prevWeek,
  formatWeekRange,
  cn,
} from "@/lib/utils";

export function ListaDeCompras() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const weekId = getWeekId(currentDate);

  const { meals } = useMeals(user?.uid);
  const { availableSet, markManyAvailable } = usePantry(user?.uid);
  const { plan } = useMenuPlan(user?.uid, weekId);
  const { list, generateList, toggleItem, addItem, removeItem } =
    useShoppingList(user?.uid, weekId);

  const [newItem, setNewItem] = useState("");

  const handleGenerate = () => {
    if (!plan) return;
    generateList(plan, meals, availableSet);
  };

  const handleAddItem = () => {
    if (!newItem.trim()) return;
    addItem(newItem);
    setNewItem("");
  };

  const checkedItems = useMemo(
    () => list?.items.filter((i) => i.checked).map((i) => i.name) ?? [],
    [list],
  );

  const handleAddToPantry = async () => {
    if (checkedItems.length === 0) return;
    await markManyAvailable(checkedItems);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <h1 className="text-xl font-bold text-foreground">Lista de Compras</h1>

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

      <div className="flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={handleGenerate}>
          <RefreshCw className="h-4 w-4" />
          Generar del menú
        </Button>
        {checkedItems.length > 0 && (
          <Button variant="primary" className="flex-1" onClick={handleAddToPantry}>
            <PackageCheck className="h-4 w-4" />
            A despensa ({checkedItems.length})
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        <Input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Agregar item..."
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAddItem();
          }}
        />
        <Button variant="secondary" onClick={handleAddItem}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {!list || list.items.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-12 w-12" />}
          title="Lista vacía"
          description="Generá la lista desde el menú semanal o agregá items manualmente"
        />
      ) : (
        <div className="flex flex-col gap-1">
          {list.items.map((item, i) => (
            <div
              key={`${item.name}-${i}`}
              className="flex items-center gap-3 rounded-[6px] border border-border bg-white px-3 py-2 transition-colors duration-150 hover:bg-background"
            >
              <button
                onClick={() => toggleItem(i)}
                className={cn(
                  "h-5 w-5 shrink-0 rounded border-2 transition-colors duration-150",
                  item.checked
                    ? "border-primary bg-primary"
                    : "border-muted-foreground",
                )}
              >
                {item.checked && (
                  <svg viewBox="0 0 20 20" className="text-primary-foreground">
                    <path
                      fill="currentColor"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    />
                  </svg>
                )}
              </button>
              <span
                className={cn(
                  "flex-1 text-sm capitalize",
                  item.checked && "text-muted-foreground line-through",
                )}
              >
                {item.name}
              </span>
              <button
                onClick={() => removeItem(i)}
                className="rounded-[6px] p-1 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
