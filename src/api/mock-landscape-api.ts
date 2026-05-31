import type { GraphSummaryRequest, LandscapeApi } from "./landscape-api";
import type { QueryMemoryRequest, QueryMemoryResult } from "./models";
import {
  mockAgentSessions,
  mockBatches,
  mockDashboardSummary,
  mockGraphSummary,
  mockQueryResult,
  mockSettingsSummary,
  mockSources,
} from "@/mocks/data";

function clone<T>(value: T): T {
  return structuredClone(value);
}

export function createMockLandscapeApi(): LandscapeApi {
  return {
    getDashboardSummary() {
      return Promise.resolve(clone(mockDashboardSummary));
    },

    listBatches() {
      return Promise.resolve(clone(mockBatches));
    },

    getBatch(batchId: string) {
      const batch = mockBatches.find((candidate) => candidate.id === batchId);
      if (!batch) {
        return Promise.reject(new Error(`Unknown ingestion batch: ${batchId}`));
      }
      return Promise.resolve(clone(batch));
    },

    listSources() {
      return Promise.resolve(clone(mockSources));
    },

    listAgentSessions() {
      return Promise.resolve(clone(mockAgentSessions));
    },

    getGraphSummary(request: GraphSummaryRequest = {}) {
      const limit = request.limit ?? 200;
      return Promise.resolve({
        ...clone(mockGraphSummary),
        limit,
        nodes: clone(mockGraphSummary.nodes.slice(0, limit)),
      });
    },

    queryMemory(request: QueryMemoryRequest): Promise<QueryMemoryResult> {
      return Promise.resolve({
        ...clone(mockQueryResult),
        query: request.text,
        reinforce: request.reinforce ?? false,
      });
    },

    getSettingsSummary() {
      return Promise.resolve(clone(mockSettingsSummary));
    },
  };
}
