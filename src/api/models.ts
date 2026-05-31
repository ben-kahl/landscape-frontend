export type ProviderKey = "googleDrive" | "oneDrive";
export type ProviderAvailability = "available" | "unconfigured" | "unavailable";

export type ProviderStatus = {
  key: ProviderKey;
  label: string;
  available: boolean;
  status: ProviderAvailability;
  reason: string | null;
};

export type GraphHealth = {
  coverage: {
    documents: number;
    chunks: number;
    entities: number;
    liveRelationships: number;
  };
  connectivity: {
    connectedEntityPercent: number;
    largestComponentEntities: number;
    isolatedEntities: number;
  };
  ingestionQuality: {
    failedFiles: number;
    skippedFiles: number;
    extractionFailures: number;
    partialSuccessBatches: number;
  };
  temporalActivity: {
    supersededFacts: number;
    recentSupersessions: number;
  };
  sourceFreshness: {
    lastSuccessfulIngestAt: string;
    recentBatchCount: number;
  };
};

export type StackServiceStatus = {
  name: "FastAPI" | "Neo4j" | "Qdrant" | "Ollama";
  status: "ok" | "warning" | "error";
  detail: string;
};

export type BatchStatus =
  | "queued"
  | "running"
  | "completed"
  | "completed_with_failures"
  | "failed";
export type BatchFileStatus =
  | "pending"
  | "converting"
  | "extracting"
  | "persisted"
  | "failed"
  | "skipped";

export type BatchFile = {
  id: string;
  name: string;
  sourceType: string;
  status: BatchFileStatus;
  message: string | null;
};

export type BatchSummary = {
  documentsProcessed: number;
  entitiesCreated: number;
  entitiesReinforced: number;
  relationsCreated: number;
  relationsReinforced: number;
  relationsSuperseded: number;
  chunksCreated: number;
  failures: number;
};

export type GraphDelta = {
  newEntities: string[];
  changedRelationships: string[];
  supersessionEvents: string[];
  duplicateWarnings: string[];
  extractionFailures: string[];
};

export type IngestionBatch = {
  id: string;
  title: string;
  source: "local_upload" | "google_drive" | "one_drive" | "conversation";
  status: BatchStatus;
  createdAt: string;
  completedAt: string | null;
  files: BatchFile[];
  summary: BatchSummary;
  graphDelta: GraphDelta;
};

export type DashboardSummary = {
  graphHealth: GraphHealth;
  providerStatus: Record<ProviderKey, ProviderStatus>;
  stack: StackServiceStatus[];
  recentBatches: IngestionBatch[];
  recentGraphChanges: string[];
};

export type GraphNode = {
  id: string;
  label: string;
  type: "Person" | "Project" | "Organization" | "Tool" | "Location" | "Concept";
  degree: number;
};

export type GraphEdge = {
  id: string;
  source: string;
  target: string;
  label: string;
  current: boolean;
};

export type GraphSummary = {
  limit: number;
  relevanceBasis: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type SourceDocument = {
  id: string;
  title: string;
  sourceType: string;
  importedAt: string;
  batchId: string;
  provenance: {
    chunkCount: number;
    entityCount: number;
    factCount: number;
  };
};

export type AgentSession = {
  id: string;
  title: string;
  startedAt: string;
  turnCount: number;
  selectedTurnCount: number;
  explicitRememberCount: number;
};

export type QueryMemoryRequest = {
  text: string;
  reinforce?: boolean;
  includeHistorical?: boolean;
};

export type QueryPathNode = {
  id: string;
  label: string;
  type: string;
};

export type QueryPathEdge = {
  id: string;
  label: string;
  source: string;
  target: string;
};

export type QueryMemoryResultItem = {
  entityId: string;
  name: string;
  type: string;
  score: number;
  path: {
    nodes: QueryPathNode[];
    edges: QueryPathEdge[];
  };
};

export type QueryMemoryResult = {
  query: string;
  reinforce: boolean;
  results: QueryMemoryResultItem[];
  chunks: Array<{
    id: string;
    sourceTitle: string;
    text: string;
    score: number;
  }>;
};

export type SettingsSummary = {
  api: {
    baseUrl: string;
    cors: "configurable" | "configured" | "missing" | "unknown";
    health: "ok" | "error";
  };
  auth: {
    status: "connected" | "disconnected";
    scope: "frontend";
    clientId: string | null;
  };
  providers: Record<ProviderKey, ProviderStatus>;
  models: {
    extractionModel: string;
    embeddingModel: string;
  };
};
