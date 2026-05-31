import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { ConnectionScreen } from "@/features/connection/connection-screen";
import { LandscapeOAuthClient } from "@/lib/oauth-client";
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
  const [message, setMessage] = useState("Completing OAuth callback handling.");

  useEffect(() => {
    const oauthClient = new LandscapeOAuthClient();
    oauthClient
      .handleCallback(window.location.href)
      .then(() => {
        setMessage("OAuth connection complete. Redirecting to dashboard.");
        window.location.assign("/");
      })
      .catch((error: unknown) => {
        const detail =
          error instanceof Error ? error.message : "Unknown OAuth error.";
        setMessage(`OAuth connection failed: ${detail}`);
      });
  }, []);

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Connecting to Landscape</h1>
      <p className="text-muted-foreground">{message}</p>
    </section>
  );
}

export function NotFoundPage() {
  return <Navigate replace to="/" />;
}
