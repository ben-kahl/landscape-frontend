import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";

import type { LandscapeApi } from "@/api/landscape-api";
import { queryKeys } from "@/api/landscape-api";
import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type IngestPageProps = {
  api?: LandscapeApi;
};

export function IngestPage({
  api = createMockLandscapeApi(),
}: IngestPageProps) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const focusUpload = params.get("intent") === "upload";
  const batches = useQuery({
    queryKey: queryKeys.batches,
    queryFn: () => api.listBatches(),
  });
  const dashboard = useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => api.getDashboardSummary(),
  });

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Ingest</h1>
        <p className="text-sm text-muted-foreground">
          Upload local files, inspect backend-owned batches, and review graph
          deltas.
        </p>
      </div>
      <Card
        data-focused={focusUpload ? "true" : "false"}
        data-testid="upload-panel"
      >
        <CardHeader>
          <CardTitle>Upload files or directories</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
            Drop files here or choose files from your system.
          </div>
          <div className="flex flex-wrap gap-2">
            <Button>Choose files</Button>
            {dashboard.data &&
              Object.values(dashboard.data.providerStatus).map((provider) => (
                <Button
                  className="bg-secondary text-secondary-foreground"
                  disabled
                  key={provider.key}
                >
                  {provider.label}
                </Button>
              ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Batch History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Documents</TableHead>
                <TableHead>Failures</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(batches.data ?? []).map((batch) => (
                <TableRow key={batch.id}>
                  <TableCell>{batch.title}</TableCell>
                  <TableCell>{batch.status}</TableCell>
                  <TableCell>{batch.summary.documentsProcessed}</TableCell>
                  <TableCell>{batch.summary.failures}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}
