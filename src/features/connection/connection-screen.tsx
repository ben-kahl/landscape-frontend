import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LandscapeOAuthClient } from "@/lib/oauth-client";
import { readApiOrigin, writeApiOrigin } from "@/lib/preferences";

export function ConnectionScreen() {
  const [apiOrigin, setApiOrigin] = useState(readApiOrigin);
  const [status, setStatus] = useState("OAuth discovery: waiting to connect");

  async function handleConnect() {
    writeApiOrigin(apiOrigin);
    setStatus("OAuth discovery: starting");

    try {
      await new LandscapeOAuthClient({ apiOrigin }).connect();
    } catch (error) {
      const detail =
        error instanceof Error ? error.message : "Unable to start OAuth.";
      setStatus(`OAuth discovery: failed - ${detail}`);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Welcome to Landscape</CardTitle>
          <p className="text-sm text-muted-foreground">
            Connect this control plane to your local Landscape API.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="block space-y-2 text-sm font-medium">
            <span>Landscape API URL</span>
            <Input
              aria-label="Landscape API URL"
              value={apiOrigin}
              onChange={(event) => setApiOrigin(event.target.value)}
            />
          </label>
          <div className="grid gap-2 text-sm text-muted-foreground">
            <p>Health check: not connected</p>
            <p>{status}</p>
          </div>
          <Button
            onClick={() => {
              void handleConnect();
            }}
          >
            Connect to Landscape
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
