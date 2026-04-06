import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { usePantry } from "@/hooks/usePantry";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AutocompleteInput } from "@/components/ui/AutocompleteInput";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoader } from "@/components/ui/PageLoader";
import { Plus, Search, Warehouse, Trash2, Minus } from "lucide-react";
import {
  INGREDIENT_CATEGORIES,
  UNITS,
  type IngredientCategory,
  type Unit,
} from "@/lib/types";
import { cn, normalizeIngredient } from "@/lib/utils";

export function Despensa() {
  const { user } = useAuth();
  const { items, loading, addItem, adjustAmount, setAmount, deleteItem } = usePantry(user?.uid);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<IngredientCategory>("otros");
  const [newAmount, setNewAmount] = useState("1");
  const [newUnit, setNewUnit] = useState<Unit>("unidades");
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

  const existingNames = useMemo(() => items.map((i) => i.name), [items]);
  const existingNamesSet = useMemo(() => new Set(existingNames), [existingNames]);
  const isDuplicate = existingNamesSet.has(normalizeIngredient(newName));

  const handleAdd = async () => {
    if (!newName.trim() || isDuplicate) return;
    const amount = parseFloat(newAmount);
    await addItem(newName, newCategory, isNaN(amount) ? 0 : amount, newUnit);
    setNewName("");
    setNewCategory("otros");
    setNewAmount("1");
    setNewUnit("unidades");
    setShowForm(false);
  };

  if (loading) return <PageLoader />;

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
                      className={cn(
                        "flex items-center gap-3 rounded-[6px] border border-border bg-white px-3 py-2",
                        item.amount === 0 && "opacity-50",
                      )}
                    >
                      <span className="flex-1 text-sm capitalize text-foreground">
                        {item.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => adjustAmount(item.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-border text-muted-foreground transition-colors duration-150 hover:bg-muted"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.amount}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!isNaN(v)) setAmount(item.id, v);
                          }}
                          className="w-16 rounded-[6px] border border-border bg-white px-2 py-1 text-center text-sm focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/12"
                        />
                        <span className="w-12 text-xs text-muted-foreground">
                          {item.unit}
                        </span>
                        <button
                          onClick={() => adjustAmount(item.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-border text-muted-foreground transition-colors duration-150 hover:bg-muted"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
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
              onConfirm={setNewName}
              suggestions={existingNames}
              placeholder="Ej: pollo"
              autoFocus
            />
            {isDuplicate && (
              <p className="mt-1 text-xs text-destructive">
                Ya existe un ingrediente con ese nombre.
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">Categoría</label>
            <Select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as IngredientCategory)}
            >
              {INGREDIENT_CATEGORIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium text-foreground">Cantidad</label>
              <Input
                type="number"
                min="0"
                step="any"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">Unidad</label>
              <Select
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value as Unit)}
                className="w-32"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
            <Button className="flex-1" onClick={handleAdd} disabled={isDuplicate}>
              Agregar
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
