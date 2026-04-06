import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "secondary" | "outline";
  className?: string;
  onClick?: () => void;
}

const variants: Record<string, string> = {
  default: "bg-primary-subtle text-primary",
  secondary: "bg-muted text-muted-foreground",
  outline: "border border-border text-foreground bg-white",
};

export function Badge({
  children,
  variant = "default",
  className,
  onClick,
}: BadgeProps) {
  return (
    <span
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium transition-colors duration-150",
        onClick && "cursor-pointer hover:opacity-80",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
