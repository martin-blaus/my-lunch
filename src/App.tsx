import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { AppShell } from "@/components/layout/AppShell";
import { Login } from "@/pages/Login";
import { useAuth } from "@/hooks/useAuth";

const MenuSemanal = lazy(() =>
  import("@/pages/MenuSemanal").then((m) => ({ default: m.MenuSemanal })),
);
const MisComidas = lazy(() =>
  import("@/pages/MisComidas").then((m) => ({ default: m.MisComidas })),
);
const Despensa = lazy(() =>
  import("@/pages/Despensa").then((m) => ({ default: m.Despensa })),
);
const ListaDeCompras = lazy(() =>
  import("@/pages/ListaDeCompras").then((m) => ({ default: m.ListaDeCompras })),
);
const Historial = lazy(() =>
  import("@/pages/Historial").then((m) => ({ default: m.Historial })),
);

function Spinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Login />;
  return <>{children}</>;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthGate>
          <Suspense fallback={<Spinner />}>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<MenuSemanal />} />
                <Route path="/comidas" element={<MisComidas />} />
                <Route path="/despensa" element={<Despensa />} />
                <Route path="/compras" element={<ListaDeCompras />} />
                <Route path="/historial" element={<Historial />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </AuthGate>
      </BrowserRouter>
    </ThemeProvider>
  );
}
