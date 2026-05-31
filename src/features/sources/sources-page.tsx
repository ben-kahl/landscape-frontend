import { useQuery } from "@tanstack/react-query";

import type { LandscapeApi } from "@/api/landscape-api";
import { queryKeys } from "@/api/landscape-api";
import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type SourcesPageProps = {
  api?: LandscapeApi;
};

export function SourcesPage({
  api = createMockLandscapeApi(),
}: SourcesPageProps) {
  const sources = useQuery({
    queryKey: queryKeys.sources,
    queryFn: () => api.listSources(),
  });

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Sources</h1>
        <p className="text-sm text-muted-foreground">
          Auditable documents, chunks, extracted facts, and provenance.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Source Library</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Chunks</TableHead>
                <TableHead>Entities</TableHead>
                <TableHead>Facts</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(sources.data ?? []).map((source) => (
                <TableRow key={source.id}>
                  <TableCell>{source.title}</TableCell>
                  <TableCell>{source.sourceType}</TableCell>
                  <TableCell>{source.provenance.chunkCount}</TableCell>
                  <TableCell>{source.provenance.entityCount}</TableCell>
                  <TableCell>{source.provenance.factCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}
