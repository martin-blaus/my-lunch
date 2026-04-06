import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { AutocompleteInput } from "@/components/ui/AutocompleteInput";
import type { Meal, MealIngredient, Unit } from "@/lib/types";
import { UNITS } from "@/lib/types";
import { X } from "lucide-react";

const TAGS = ["vegetariano", "saludable", "sabroso"];

interface MealFormProps {
  initial?: Meal;
  knownIngredients?: string[];
  onSubmit: (data: {
    name: string;
    ingredients: MealIngredient[];
    tags: string[];
  }) => void;
  onCancel: () => void;
}

export function MealForm({ initial, knownIngredients = [], onSubmit, onCancel }: MealFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [ingredients, setIngredients] = useState<MealIngredient[]>(
    initial?.ingredients ?? [],
  );
  const [tags, setTags] = useState<string[]>(
    (initial?.tags ?? []).filter((t) => TAGS.includes(t)),
  );

  const [ingName, setIngName] = useState("");
  const [ingAmount, setIngAmount] = useState("");
  const [ingUnit, setIngUnit] = useState<Unit>("g");

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const addIngredient = (selectedName: string) => {
    const normalized = selectedName.trim().toLowerCase();
    if (!normalized || !knownIngredients.includes(normalized)) return;
    if (ingredients.some((i) => i.name === normalized)) return;
    const amount = parseFloat(ingAmount);
    const ingredient: MealIngredient = {
      name: normalized,
      ...(ingAmount && !isNaN(amount) ? { amount, unit: ingUnit } : {}),
    };
    setIngredients((prev) => [...prev, ingredient]);
    setIngName("");
    setIngAmount("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), ingredients, tags });
  };

  const availableIngredients = knownIngredients.filter(
    (s) => !ingredients.some((i) => i.name === s),
  );

  const formatIngredient = (ing: MealIngredient) =>
    ing.amount ? `${ing.name} · ${ing.amount} ${ing.unit}` : ing.name;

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
          <div className="flex flex-col gap-2">
            <AutocompleteInput
              value={ingName}
              onChange={setIngName}
              onConfirm={addIngredient}
              suggestions={availableIngredients}
              placeholder="Buscar ingrediente..."
            />
            <div className="flex gap-2">
              <Input
                type="number"
                min="0"
                step="any"
                value={ingAmount}
                onChange={(e) => setIngAmount(e.target.value)}
                placeholder="Cantidad (opcional)"
                className="flex-1"
              />
              <select
                value={ingUnit}
                onChange={(e) => setIngUnit(e.target.value as Unit)}
                className="rounded-[6px] border border-border bg-white px-2 py-2 text-sm focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/12"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
              <Button
                type="button"
                variant="secondary"
                onClick={() => addIngredient(ingName)}
                disabled={!ingName.trim()}
              >
                +
              </Button>
            </div>
          </div>
        )}
        {ingredients.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ingredients.map((ing) => (
              <Badge key={ing.name} variant="secondary" className="gap-1">
                {formatIngredient(ing)}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() =>
                    setIngredients((prev) => prev.filter((i) => i.name !== ing.name))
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
