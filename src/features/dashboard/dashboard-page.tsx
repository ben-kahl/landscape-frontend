import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import type { LandscapeApi } from "@/api/landscape-api";
import { queryKeys } from "@/api/landscape-api";
import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DashboardPageProps = {
  api?: LandscapeApi;
};

export function DashboardPage({
  api = createMockLandscapeApi(),
}: DashboardPageProps) {
  const dashboard = useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => api.getDashboardSummary(),
  });

  const summary = dashboard.data;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Memory health, recent ingestion, provider readiness, and stack
            status.
          </p>
        </div>
        <Button asChild>
          <Link to="/ingest?intent=upload">Start ingestion</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Graph Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>
              {summary
                ? `${summary.graphHealth.coverage.entities} entities`
                : "Loading entities"}
            </p>
            <p>
              {summary
                ? `${summary.graphHealth.connectivity.connectedEntityPercent}% connected`
                : "Loading connectivity"}
            </p>
            <p className="text-sm text-muted-foreground">
              {summary?.graphHealth.connectivity.isolatedEntities ?? 0} isolated
              entities
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Providers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {summary &&
              Object.values(summary.providerStatus).map((provider) => (
                <div
                  className="flex items-center justify-between gap-3"
                  key={provider.key}
                >
                  <span>{provider.label}</span>
                  <Badge>{provider.status}</Badge>
                </div>
              ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Graph Changes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {(summary?.recentGraphChanges ?? []).map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
