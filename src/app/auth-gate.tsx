import { Navigate, Outlet, useLocation } from "react-router-dom";

import { ConnectionScreen } from "@/features/connection/connection-screen";
import { readAuthState } from "@/lib/preferences";

export function AuthGate() {
  const location = useLocation();
  const auth = readAuthState();

  if (location.pathname === "/oauth/callback") {
    return <Outlet />;
  }

  if (!auth.accessToken) {
    return <ConnectionScreen />;
  }

  return <Outlet />;
}

export function OAuthCallbackPage() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Connecting to Landscape</h1>
      <p className="text-muted-foreground">
        Completing OAuth callback handling.
      </p>
    </section>
  );
}

export function NotFoundPage() {
  return <Navigate replace to="/" />;
}
