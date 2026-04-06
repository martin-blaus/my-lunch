import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import type { Meal, MealCategory } from "@/lib/types";
import { MEAL_CATEGORY_LABELS } from "@/lib/types";
import { X } from "lucide-react";

interface MealFormProps {
  initial?: Meal;
  onSubmit: (data: {
    name: string;
    categories: MealCategory[];
    ingredients: string[];
    tags: string[];
  }) => void;
  onCancel: () => void;
}

export function MealForm({ initial, onSubmit, onCancel }: MealFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [categories, setCategories] = useState<MealCategory[]>(
    initial?.categories ?? ["ambas"],
  );
  const [ingredients, setIngredients] = useState<string[]>(
    initial?.ingredients ?? [],
  );
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [ingredientInput, setIngredientInput] = useState("");
  const [tagInput, setTagInput] = useState("");

  const toggleCategory = (cat: MealCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const addIngredient = () => {
    const val = ingredientInput.trim().toLowerCase();
    if (val && !ingredients.includes(val)) {
      setIngredients((prev) => [...prev, val]);
    }
    setIngredientInput("");
  };

  const addTag = () => {
    const val = tagInput.trim().toLowerCase();
    if (val && !tags.includes(val)) {
      setTags((prev) => [...prev, val]);
    }
    setTagInput("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || categories.length === 0) return;
    onSubmit({ name: name.trim(), categories, ingredients, tags });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">Nombre</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Milanesas con puré"
          required
          autoFocus
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">Categoría</label>
        <div className="flex gap-2">
          {(Object.keys(MEAL_CATEGORY_LABELS) as MealCategory[]).map((cat) => (
            <Badge
              key={cat}
              variant={categories.includes(cat) ? "default" : "outline"}
              onClick={() => toggleCategory(cat)}
            >
              {MEAL_CATEGORY_LABELS[cat]}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">Ingredientes</label>
        <div className="flex gap-2">
          <Input
            value={ingredientInput}
            onChange={(e) => setIngredientInput(e.target.value)}
            placeholder="Agregar ingrediente"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addIngredient();
              }
            }}
          />
          <Button type="button" variant="secondary" onClick={addIngredient}>
            +
          </Button>
        </div>
        {ingredients.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ingredients.map((ing) => (
              <Badge key={ing} variant="secondary" className="gap-1">
                {ing}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() =>
                    setIngredients((prev) => prev.filter((i) => i !== ing))
                  }
                />
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">Tags</label>
        <div className="flex gap-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Ej: rápido, vegetariano"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
          />
          <Button type="button" variant="secondary" onClick={addTag}>
            +
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1">
                {tag}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() =>
                    setTags((prev) => prev.filter((t) => t !== tag))
                  }
                />
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="button" variant="ghost" className="flex-1" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" className="flex-1">
          {initial ? "Guardar" : "Crear comida"}
        </Button>
      </div>
    </form>
  );
}
