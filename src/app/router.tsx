import { createMemoryRouter, RouterProvider } from "react-router-dom";

import { AppShell } from "@/app/app-shell";
import { AuthGate, NotFoundPage, OAuthCallbackPage } from "@/app/auth-gate";

function DashboardPage() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="text-muted-foreground">
        Graph health, recent ingestion, and stack status.
      </p>
    </section>
  );
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">
        This control-plane workspace is being scaffolded.
      </p>
    </section>
  );
}

export function buildRouter(initialPath = "/") {
  return createMemoryRouter(
    [
      {
        element: <AuthGate />,
        children: [
          { path: "/oauth/callback", element: <OAuthCallbackPage /> },
          {
            element: <AppShell />,
            children: [
              { path: "/", element: <DashboardPage /> },
              { path: "/ingest", element: <PlaceholderPage title="Ingest" /> },
              { path: "/graph", element: <PlaceholderPage title="Graph" /> },
              {
                path: "/sources",
                element: <PlaceholderPage title="Sources" />,
              },
              {
                path: "/agent-memory",
                element: <PlaceholderPage title="Agent Memory" />,
              },
              {
                path: "/settings",
                element: <PlaceholderPage title="Settings" />,
              },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
    { initialEntries: [initialPath] },
  );
}

export function createAppRouter({
  initialPath = "/",
}: { initialPath?: string } = {}) {
  return <RouterProvider router={buildRouter(initialPath)} />;
}
