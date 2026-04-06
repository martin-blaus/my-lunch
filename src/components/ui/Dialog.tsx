import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Dialog({ open, onClose, title, children, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className={cn(
        "fixed inset-0 m-0 h-full w-full max-w-none max-h-none bg-white p-0 backdrop:bg-black/40",
        "sm:inset-auto sm:m-auto sm:h-auto sm:max-w-md sm:rounded-[12px] sm:border-0 sm:shadow-[0_20px_60px_rgba(0,0,0,0.15)]",
        "open:flex open:flex-col",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        {title && <h2 className="text-lg font-semibold text-foreground">{title}</h2>}
        <button onClick={onClose} className="ml-auto rounded-[6px] p-1 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">{children}</div>
    </dialog>
  );
}
