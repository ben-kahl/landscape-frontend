import { describe, expect, it } from "vitest";

import { createMockLandscapeApi } from "./mock-landscape-api";

describe("mock Landscape API", () => {
  it("returns dashboard health, provider status, and recent activity", async () => {
    const api = createMockLandscapeApi();

    const summary = await api.getDashboardSummary();

    expect(summary.graphHealth.coverage.entities).toBeGreaterThan(0);
    expect(
      summary.graphHealth.connectivity.connectedEntityPercent,
    ).toBeGreaterThan(0);
    expect(summary.providerStatus.googleDrive.available).toBe(false);
    expect(summary.recentBatches.length).toBeGreaterThan(0);
  });

  it("returns backend-owned ingestion batches and file statuses", async () => {
    const api = createMockLandscapeApi();

    const batches = await api.listBatches();
    const batch = await api.getBatch(batches[0]!.id);

    expect(batch.files.map((file) => file.status)).toContain("persisted");
    expect(batch.summary.relationsSuperseded).toBeGreaterThanOrEqual(0);
    expect(batch.graphDelta.newEntities.length).toBeGreaterThan(0);
  });

  it("caps graph summaries at the requested limit and labels the relevance basis", async () => {
    const api = createMockLandscapeApi();

    const graph = await api.getGraphSummary({ limit: 2 });

    expect(graph.limit).toBe(2);
    expect(graph.nodes).toHaveLength(2);
    expect(graph.relevanceBasis).toMatch(/highly connected/i);
  });

  it("returns source, agent memory, and settings data", async () => {
    const api = createMockLandscapeApi();

    const [sources, sessions, settings] = await Promise.all([
      api.listSources(),
      api.listAgentSessions(),
      api.getSettingsSummary(),
    ]);

    expect(sources[0]!.provenance.factCount).toBeGreaterThan(0);
    expect(sessions[0]!.selectedTurnCount).toBeGreaterThan(0);
    expect(settings.auth.scope).toBe("frontend");
  });

  it("does not reinforce retrieval playground queries by default", async () => {
    const api = createMockLandscapeApi();

    const result = await api.queryMemory({
      text: "Who is connected to Project Aurora?",
    });

    expect(result.reinforce).toBe(false);
    expect(result.results.length).toBeGreaterThan(0);
    expect(result.results[0]!.path.nodes.length).toBeGreaterThan(1);
  });
});
