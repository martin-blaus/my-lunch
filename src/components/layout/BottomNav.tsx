import { NavLink } from "react-router-dom";
import {
  CalendarDays,
  UtensilsCrossed,
  Warehouse,
  ShoppingCart,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/", icon: CalendarDays, label: "Menú" },
  { to: "/comidas", icon: UtensilsCrossed, label: "Comidas" },
  { to: "/despensa", icon: Warehouse, label: "Despensa" },
  { to: "/compras", icon: ShoppingCart, label: "Compras" },
  { to: "/historial", icon: BarChart3, label: "Historial" },
] as const;

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-white safe-bottom">
      <div className="mx-auto flex max-w-lg">
        {tabs.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex flex-1 flex-col items-center gap-0.5 py-2 text-xs transition-colors duration-150",
                isActive
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground",
              )
            }
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
