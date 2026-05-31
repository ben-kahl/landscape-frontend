import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import type { LandscapeApi } from "@/api/landscape-api";
import { queryKeys } from "@/api/landscape-api";
import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import type { QueryMemoryResult } from "@/api/models";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraphCanvas } from "./graph-canvas";

type GraphPageProps = {
  api?: LandscapeApi;
};

export function GraphPage({ api = createMockLandscapeApi() }: GraphPageProps) {
  const [queryText, setQueryText] = useState("");
  const [queryResult, setQueryResult] = useState<QueryMemoryResult | null>(
    null,
  );
  const graph = useQuery({
    queryKey: queryKeys.graphSummary(200),
    queryFn: () => api.getGraphSummary({ limit: 200 }),
  });

  async function runRetrieval() {
    const result = await api.queryMemory({ text: queryText, reinforce: false });
    setQueryResult(result);
  }

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Memory Graph</h1>
        <p className="text-sm text-muted-foreground">
          Explore current memory, inspect provenance paths, and test retrieval
          without reinforcement.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Retrieval Playground</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="grid gap-2 text-sm font-medium">
            <span>Retrieval query</span>
            <Input
              aria-label="Retrieval query"
              onChange={(event) => setQueryText(event.target.value)}
              value={queryText}
            />
          </label>
          <Button onClick={() => void runRetrieval()}>Run retrieval</Button>
          {queryResult && (
            <ul className="list-disc pl-5 text-sm">
              {queryResult.results.map((result) => (
                <li key={result.entityId}>
                  {result.name} ({result.type}) score {result.score}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" />
        Include historical facts
      </label>

      <Tabs defaultValue="whole-map">
        <TabsList aria-label="Graph modes">
          <TabsTrigger value="neighborhood">Neighborhood</TabsTrigger>
          <TabsTrigger value="whole-map">Whole-memory map</TabsTrigger>
          <TabsTrigger value="explain">Explain path</TabsTrigger>
        </TabsList>
        <TabsContent value="neighborhood">
          Search for an entity to inspect its neighborhood.
        </TabsContent>
        <TabsContent value="whole-map">
          {graph.data && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {graph.data.relevanceBasis}
              </p>
              <GraphCanvas graph={graph.data} />
            </div>
          )}
        </TabsContent>
        <TabsContent value="explain">
          Run a retrieval query to inspect provenance paths.
        </TabsContent>
      </Tabs>
    </section>
  );
}
