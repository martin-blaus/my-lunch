import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { usePantry } from "@/hooks/usePantry";
import { useMeals } from "@/hooks/useMeals";
import { useIngredients } from "@/hooks/useIngredients";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { AutocompleteInput } from "@/components/ui/AutocompleteInput";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { EmptyState } from "@/components/ui/EmptyState";
import { Plus, Search, Warehouse, Trash2 } from "lucide-react";
import {
  INGREDIENT_CATEGORIES,
  type IngredientCategory,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export function Despensa() {
  const { user } = useAuth();
  const { items, addItem, toggleAvailable, deleteItem } = usePantry(user?.uid);
  const { meals } = useMeals(user?.uid);
  const allIngredients = useIngredients(meals);
  const existingNames = new Set(items.map((i) => i.name));
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<IngredientCategory>("otros");
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<IngredientCategory | "all">("all");

  const grouped = useMemo(() => {
    let filtered = items;
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter((i) => i.name.includes(q));
    }
    if (filterCat !== "all") {
      filtered = filtered.filter((i) => i.category === filterCat);
    }

    const groups: Record<string, typeof items> = {};
    for (const item of filtered) {
      const cat = item.category || "otros";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    return groups;
  }, [items, search, filterCat]);

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addItem(newName, newCategory);
    setNewName("");
    setNewCategory("otros");
    setShowForm(false);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Despensa</h1>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4" /> Agregar
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar ingrediente..."
          className="pl-9"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <Badge
          variant={filterCat === "all" ? "default" : "outline"}
          onClick={() => setFilterCat("all")}
        >
          Todas
        </Badge>
        {INGREDIENT_CATEGORIES.map(({ value, label }) => (
          <Badge
            key={value}
            variant={filterCat === value ? "default" : "outline"}
            onClick={() => setFilterCat(value)}
          >
            {label}
          </Badge>
        ))}
      </div>

      {Object.keys(grouped).length === 0 ? (
        <EmptyState
          icon={<Warehouse className="h-12 w-12" />}
          title={items.length === 0 ? "Despensa vacía" : "Sin resultados"}
          description={
            items.length === 0
              ? "Agregá ingredientes para empezar"
              : "Probá con otra búsqueda"
          }
          action={
            items.length === 0 && (
              <Button onClick={() => setShowForm(true)}>
                <Plus className="h-4 w-4" /> Agregar ingrediente
              </Button>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {INGREDIENT_CATEGORIES.filter(({ value }) => grouped[value]).map(
            ({ value, label }) => (
              <div key={value}>
                <h2 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                  {label}
                </h2>
                <div className="flex flex-col gap-1">
                  {grouped[value].map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-[6px] border border-border bg-white px-3 py-2 transition-colors duration-150 hover:bg-background"
                    >
                      <button
                        onClick={() => toggleAvailable(item)}
                        className={cn(
                          "h-5 w-5 shrink-0 rounded-full border-2 transition-colors duration-150",
                          item.available
                            ? "border-primary bg-primary"
                            : "border-muted-foreground",
                        )}
                      >
                        {item.available && (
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
                          !item.available && "text-muted-foreground line-through",
                        )}
                      >
                        {item.name}
                      </span>
                      <button
                        onClick={() => deleteItem(item.id)}
                        className="rounded-[6px] p-1 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ),
          )}
        </div>
      )}

      <Dialog
        open={showForm}
        onClose={() => setShowForm(false)}
        title="Agregar ingrediente"
      >
        <div className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">Nombre</label>
            <AutocompleteInput
              value={newName}
              onChange={setNewName}
              onConfirm={(val) => {
                setNewName(val);
              }}
              suggestions={allIngredients.filter((s) => !existingNames.has(s))}
              placeholder="Ej: pollo"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">Categoría</label>
            <Select
              value={newCategory}
              onChange={(e) =>
                setNewCategory(e.target.value as IngredientCategory)
              }
            >
              {INGREDIENT_CATEGORIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => setShowForm(false)}
            >
              Cancelar
            </Button>
            <Button className="flex-1" onClick={handleAdd}>
              Agregar
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
