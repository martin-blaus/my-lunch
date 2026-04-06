import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMeals } from "@/hooks/useMeals";
import { MealCard } from "@/components/meals/MealCard";
import { MealForm } from "@/components/meals/MealForm";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoader } from "@/components/ui/PageLoader";
import { Plus, Search, UtensilsCrossed } from "lucide-react";
import type { Meal, MealIngredient } from "@/lib/types";
import { usePantry } from "@/hooks/usePantry";

export function MisComidas() {
  const { user } = useAuth();
  const { meals, loading, addMeal, updateMeal, deleteMeal, toggleFavorite } = useMeals(
    user?.uid,
  );
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Meal | null>(null);
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const { items: pantryItems } = usePantry(user?.uid);
  const allIngredients = pantryItems.map((i) => i.name).sort();

  const allTags = useMemo(() => {
    const set = new Set<string>();
    meals.forEach((m) => m.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [meals]);

  const filtered = useMemo(() => {
    let result = meals;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.ingredients.some((i) => i.name.includes(q)),
      );
    }
    if (selectedTag) {
      result = result.filter((m) => m.tags.includes(selectedTag));
    }
    return result;
  }, [meals, search, selectedTag]);

  const handleSubmit = async (data: {
    name: string;
    ingredients: MealIngredient[];
    tags: string[];
  }) => {
    if (editing) {
      await updateMeal(editing.id, data);
    } else {
      await addMeal(data);
    }
    setShowForm(false);
    setEditing(null);
  };

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Mis Comidas</h1>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4" /> Nueva
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar comida o ingrediente..."
          className="pl-9"
        />
      </div>

      {allTags.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {allTags.map((tag) => (
            <Badge
              key={tag}
              variant={selectedTag === tag ? "default" : "outline"}
              onClick={() =>
                setSelectedTag((prev) => (prev === tag ? null : tag))
              }
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-12 w-12" />}
          title={meals.length === 0 ? "Sin comidas" : "Sin resultados"}
          description={
            meals.length === 0
              ? "Agregá tu primera comida para empezar"
              : "Probá con otra búsqueda"
          }
          action={
            meals.length === 0 && (
              <Button onClick={() => setShowForm(true)}>
                <Plus className="h-4 w-4" /> Crear comida
              </Button>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((meal) => (
            <MealCard
              key={meal.id}
              meal={meal}
              onEdit={() => {
                setEditing(meal);
                setShowForm(true);
              }}
              onDelete={() => deleteMeal(meal.id)}
              onToggleFavorite={() => toggleFavorite(meal)}
            />
          ))}
        </div>
      )}

      <Dialog
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditing(null);
        }}
        title={editing ? "Editar comida" : "Nueva comida"}
      >
        <MealForm
          initial={editing ?? undefined}
          knownIngredients={allIngredients}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      </Dialog>
    </div>
  );
}
