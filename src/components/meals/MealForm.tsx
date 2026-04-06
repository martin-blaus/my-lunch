import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { AutocompleteInput } from "@/components/ui/AutocompleteInput";
import type { Meal } from "@/lib/types";
import { X } from "lucide-react";

const TAGS = ["vegetariano", "saludable", "sabroso"];

interface MealFormProps {
  initial?: Meal;
  knownIngredients?: string[];
  onSubmit: (data: {
    name: string;
    ingredients: string[];
    tags: string[];
  }) => void;
  onCancel: () => void;
}

export function MealForm({ initial, knownIngredients = [], onSubmit, onCancel }: MealFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [ingredients, setIngredients] = useState<string[]>(
    initial?.ingredients ?? [],
  );
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [ingredientInput, setIngredientInput] = useState("");

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const addIngredient = (val: string) => {
    const normalized = val.trim().toLowerCase();
    if (normalized && knownIngredients.includes(normalized) && !ingredients.includes(normalized)) {
      setIngredients((prev) => [...prev, normalized]);
    }
    setIngredientInput("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), ingredients, tags });
  };

  const availableIngredients = knownIngredients.filter((s) => !ingredients.includes(s));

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
        <label className="mb-1 block text-sm font-medium text-foreground">
          Ingredientes
          {knownIngredients.length === 0 && (
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              (agregá ingredientes desde Despensa primero)
            </span>
          )}
        </label>
        {knownIngredients.length > 0 && (
          <AutocompleteInput
            value={ingredientInput}
            onChange={setIngredientInput}
            onConfirm={addIngredient}
            suggestions={availableIngredients}
            placeholder="Buscar ingrediente..."
          />
        )}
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
          {TAGS.map((tag) => (
            <Badge
              key={tag}
              variant={tags.includes(tag) ? "default" : "outline"}
              onClick={() => toggleTag(tag)}
            >
              {tag}
            </Badge>
          ))}
        </div>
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
