import { NavLink, Outlet } from "react-router-dom";

import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/ingest", label: "Ingest" },
  { to: "/graph", label: "Graph" },
  { to: "/sources", label: "Sources" },
  { to: "/agent-memory", label: "Agent Memory" },
  { to: "/settings", label: "Settings" },
] as const;

export function AppShell() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-6 py-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Landscape
            </p>
            <p className="text-lg font-semibold">Memory Control Plane</p>
          </div>
          <nav aria-label="Primary" className="flex flex-wrap gap-2">
            {navItems.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    isActive && "bg-accent text-accent-foreground",
                  )
                }
                end={item.to === "/"}
                key={item.to}
                to={item.to}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
