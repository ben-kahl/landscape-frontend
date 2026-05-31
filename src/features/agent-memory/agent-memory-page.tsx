import { useQuery } from "@tanstack/react-query";

import type { LandscapeApi } from "@/api/landscape-api";
import { queryKeys } from "@/api/landscape-api";
import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type AgentMemoryPageProps = {
  api?: LandscapeApi;
};

export function AgentMemoryPage({
  api = createMockLandscapeApi(),
}: AgentMemoryPageProps) {
  const sessions = useQuery({
    queryKey: queryKeys.agentSessions,
    queryFn: () => api.listAgentSessions(),
  });

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Agent Memory</h1>
        <p className="text-sm text-muted-foreground">
          Captured sessions, selected turns, and explicit remembers.
        </p>
      </div>
      <Badge>read-only</Badge>
      <Card>
        <CardHeader>
          <CardTitle>Captured Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Session</TableHead>
                <TableHead>Turns</TableHead>
                <TableHead>Selected</TableHead>
                <TableHead>Explicit remembers</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(sessions.data ?? []).map((session) => (
                <TableRow key={session.id}>
                  <TableCell>{session.title}</TableCell>
                  <TableCell>{session.turnCount}</TableCell>
                  <TableCell>{session.selectedTurnCount}</TableCell>
                  <TableCell>{session.explicitRememberCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}
