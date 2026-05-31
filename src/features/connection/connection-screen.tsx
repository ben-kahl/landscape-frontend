import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { readApiOrigin } from "@/lib/preferences";

export function ConnectionScreen() {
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
              defaultValue={readApiOrigin()}
            />
          </label>
          <div className="grid gap-2 text-sm text-muted-foreground">
            <p>Health check: not connected</p>
            <p>OAuth discovery: waiting to connect</p>
          </div>
          <Button>Connect to Landscape</Button>
        </CardContent>
      </Card>
    </main>
  );
}
