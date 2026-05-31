import {
  createBrowserRouter,
  createMemoryRouter,
  RouterProvider,
  type RouteObject,
} from "react-router-dom";

import { AppShell } from "@/app/app-shell";
import { AuthGate, NotFoundPage, OAuthCallbackPage } from "@/app/auth-gate";
import { AgentMemoryPage } from "@/features/agent-memory/agent-memory-page";
import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { GraphPage } from "@/features/graph/graph-page";
import { IngestPage } from "@/features/ingest/ingest-page";
import { SettingsPage } from "@/features/settings/settings-page";
import { SourcesPage } from "@/features/sources/sources-page";

const routes: RouteObject[] = [
  {
    element: <AuthGate />,
    children: [
      { path: "/oauth/callback", element: <OAuthCallbackPage /> },
      {
        element: <AppShell />,
        children: [
          { path: "/", element: <DashboardPage /> },
          { path: "/ingest", element: <IngestPage /> },
          { path: "/graph", element: <GraphPage /> },
          { path: "/sources", element: <SourcesPage /> },
          { path: "/agent-memory", element: <AgentMemoryPage /> },
          { path: "/settings", element: <SettingsPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export function buildRouter(initialPath = "/") {
  return createMemoryRouter(routes, { initialEntries: [initialPath] });
}

export function createAppRouter({
  initialPath,
}: { initialPath?: string } = {}) {
  const router = initialPath
    ? buildRouter(initialPath)
    : createBrowserRouter(routes);

  return <RouterProvider router={router} />;
}
