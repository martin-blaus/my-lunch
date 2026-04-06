import { useState, useRef, useEffect, useId, useMemo } from "react";
import { cn } from "@/lib/utils";

interface AutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onConfirm: (value: string) => void;
  suggestions: string[];
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}

export function AutocompleteInput({
  value,
  onChange,
  onConfirm,
  suggestions,
  placeholder,
  autoFocus,
  className,
}: AutocompleteInputProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(() => {
    const trimmed = value.trim().toLowerCase();
    return trimmed
      ? suggestions.filter((s) => s.includes(trimmed) && s !== trimmed)
      : [];
  }, [value, suggestions]);

  const showDropdown = open && filtered.length > 0;

  useEffect(() => {
    setActiveIndex(-1);
  }, [value]);

  const handleSelect = (suggestion: string) => {
    onConfirm(suggestion);
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && filtered[activeIndex]) {
        handleSelect(filtered[activeIndex]);
      } else if (!showDropdown && value.trim()) {
        onConfirm(value);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className={cn("relative", className)}>
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          // Delay close so click on list item registers first
          setTimeout(() => setOpen(false), 150);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        aria-controls={showDropdown ? listId : undefined}
        aria-activedescendant={
          activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
        }
        className={cn(
          "flex h-10 w-full rounded-[6px] border border-border bg-white px-3 py-2 text-sm transition-all duration-150 placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/12",
        )}
      />

      {showDropdown && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-52 w-full overflow-y-auto rounded-[8px] border border-border bg-white py-1 shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
        >
          {filtered.map((suggestion, i) => (
            <li
              key={suggestion}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={() => handleSelect(suggestion)}
              className={cn(
                "cursor-pointer px-3 py-2 text-sm capitalize transition-colors duration-100",
                i === activeIndex
                  ? "bg-primary-subtle text-primary"
                  : "text-foreground hover:bg-muted",
              )}
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
