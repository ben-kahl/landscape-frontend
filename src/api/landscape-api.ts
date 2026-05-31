import type {
  AgentSession,
  DashboardSummary,
  GraphSummary,
  IngestionBatch,
  QueryMemoryRequest,
  QueryMemoryResult,
  SettingsSummary,
  SourceDocument,
} from "./models";

export type GraphSummaryRequest = {
  limit?: number;
};

export type LandscapeApi = {
  getDashboardSummary(): Promise<DashboardSummary>;
  listBatches(): Promise<IngestionBatch[]>;
  getBatch(batchId: string): Promise<IngestionBatch>;
  listSources(): Promise<SourceDocument[]>;
  listAgentSessions(): Promise<AgentSession[]>;
  getGraphSummary(request?: GraphSummaryRequest): Promise<GraphSummary>;
  queryMemory(request: QueryMemoryRequest): Promise<QueryMemoryResult>;
  getSettingsSummary(): Promise<SettingsSummary>;
};

export const queryKeys = {
  dashboard: ["dashboard"] as const,
  batches: ["ingest", "batches"] as const,
  batch: (batchId: string) => ["ingest", "batches", batchId] as const,
  sources: ["sources"] as const,
  agentSessions: ["agent-memory", "sessions"] as const,
  graphSummary: (limit: number) => ["graph", "summary", limit] as const,
  settings: ["settings"] as const,
};
