import { http, HttpResponse } from "msw";

import { createMockLandscapeApi } from "@/api/mock-landscape-api";

const api = createMockLandscapeApi();

export const handlers = [
  http.get("/healthz", () => HttpResponse.json({ status: "ok" })),
  http.get("/health/summary", async () =>
    HttpResponse.json(await api.getDashboardSummary()),
  ),
  http.get("/ingest/batches", async () =>
    HttpResponse.json(await api.listBatches()),
  ),
  http.get("/sources", async () => HttpResponse.json(await api.listSources())),
  http.get("/agent-memory/sessions", async () =>
    HttpResponse.json(await api.listAgentSessions()),
  ),
  http.get("/graph/summary", async ({ request }) => {
    const limitParam = new URL(request.url).searchParams.get("limit");
    const limit = limitParam ? Number(limitParam) : 200;
    return HttpResponse.json(await api.getGraphSummary({ limit }));
  }),
  http.get("/settings/summary", async () =>
    HttpResponse.json(await api.getSettingsSummary()),
  ),
  http.post("/query", async ({ request }) => {
    const body = (await request.json()) as {
      text: string;
      reinforce?: boolean;
    };
    return HttpResponse.json(await api.queryMemory(body));
  }),
];
