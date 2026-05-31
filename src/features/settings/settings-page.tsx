import { useQuery } from "@tanstack/react-query";

import type { LandscapeApi } from "@/api/landscape-api";
import { queryKeys } from "@/api/landscape-api";
import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type SettingsPageProps = {
  api?: LandscapeApi;
};

export function SettingsPage({
  api = createMockLandscapeApi(),
}: SettingsPageProps) {
  const settings = useQuery({
    queryKey: queryKeys.settings,
    queryFn: () => api.getSettingsSummary(),
  });

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Connection, OAuth, provider configuration, and restrained diagnostics.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Connection</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>{settings.data?.api.baseUrl}</p>
            <p>CORS: {settings.data?.api.cors}</p>
            <p>OAuth scope: {settings.data?.auth.scope}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Providers and Models</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {settings.data &&
              Object.values(settings.data.providers).map((provider) => (
                <p key={provider.key}>
                  {provider.label}: {provider.status}
                </p>
              ))}
            <p>{settings.data?.models.extractionModel}</p>
            <p>{settings.data?.models.embeddingModel}</p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
