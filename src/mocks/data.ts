import type {
  AgentSession,
  DashboardSummary,
  GraphSummary,
  IngestionBatch,
  QueryMemoryResult,
  SettingsSummary,
  SourceDocument,
} from "@/api/models";

export const mockBatches: IngestionBatch[] = [
  {
    id: "batch-aurora-docs",
    title: "Aurora planning docs",
    source: "local_upload",
    status: "completed_with_failures",
    createdAt: "2026-05-31T18:05:00Z",
    completedAt: "2026-05-31T18:11:00Z",
    files: [
      {
        id: "file-aurora-brief",
        name: "aurora-brief.md",
        sourceType: "markdown",
        status: "persisted",
        message: null,
      },
      {
        id: "file-aurora-budget",
        name: "aurora-budget.xlsx",
        sourceType: "xlsx",
        status: "persisted",
        message: null,
      },
      {
        id: "file-aurora-scan",
        name: "whiteboard-scan.heic",
        sourceType: "image",
        status: "failed",
        message:
          "Image ingestion is not enabled in this v1 control plane mock.",
      },
    ],
    summary: {
      documentsProcessed: 2,
      entitiesCreated: 9,
      entitiesReinforced: 4,
      relationsCreated: 12,
      relationsReinforced: 3,
      relationsSuperseded: 1,
      chunksCreated: 17,
      failures: 1,
    },
    graphDelta: {
      newEntities: ["Project Aurora", "Sarah Chen", "Platform Team"],
      changedRelationships: [
        "Project Aurora USES Neo4j",
        "Sarah Chen LEADS Platform Team",
      ],
      supersessionEvents: [
        "Project Aurora database choice superseded PostgreSQL with Neo4j",
      ],
      duplicateWarnings: ["Sarah C. may duplicate Sarah Chen"],
      extractionFailures: ["whiteboard-scan.heic"],
    },
  },
  {
    id: "batch-agent-capture",
    title: "Conversation capture window",
    source: "conversation",
    status: "completed",
    createdAt: "2026-05-31T17:20:00Z",
    completedAt: "2026-05-31T17:23:00Z",
    files: [
      {
        id: "file-session-alpha",
        name: "session-alpha-selected-turns",
        sourceType: "conversation",
        status: "persisted",
        message: null,
      },
    ],
    summary: {
      documentsProcessed: 1,
      entitiesCreated: 3,
      entitiesReinforced: 6,
      relationsCreated: 4,
      relationsReinforced: 5,
      relationsSuperseded: 0,
      chunksCreated: 5,
      failures: 0,
    },
    graphDelta: {
      newEntities: ["Ingest Dashboard", "Cosmograph"],
      changedRelationships: ["Landscape Frontend USES Cosmograph"],
      supersessionEvents: [],
      duplicateWarnings: [],
      extractionFailures: [],
    },
  },
];

export const providerStatus = {
  googleDrive: {
    key: "googleDrive",
    label: "Google Drive",
    available: false,
    status: "unconfigured",
    reason: "Backend provider import is not configured.",
  },
  oneDrive: {
    key: "oneDrive",
    label: "OneDrive",
    available: false,
    status: "unconfigured",
    reason: "Backend provider import is not configured.",
  },
} as const;

export const mockDashboardSummary: DashboardSummary = {
  graphHealth: {
    coverage: {
      documents: 42,
      chunks: 318,
      entities: 156,
      liveRelationships: 241,
    },
    connectivity: {
      connectedEntityPercent: 87,
      largestComponentEntities: 128,
      isolatedEntities: 11,
    },
    ingestionQuality: {
      failedFiles: 1,
      skippedFiles: 3,
      extractionFailures: 1,
      partialSuccessBatches: 1,
    },
    temporalActivity: {
      supersededFacts: 14,
      recentSupersessions: 1,
    },
    sourceFreshness: {
      lastSuccessfulIngestAt: "2026-05-31T18:11:00Z",
      recentBatchCount: 2,
    },
  },
  providerStatus,
  stack: [
    { name: "FastAPI", status: "ok", detail: "http://localhost:8000" },
    {
      name: "Neo4j",
      status: "ok",
      detail: "156 entities, 241 live relationships",
    },
    {
      name: "Qdrant",
      status: "ok",
      detail: "entities and chunks collections ready",
    },
    {
      name: "Ollama",
      status: "warning",
      detail: "model warmup not checked by mock API",
    },
  ],
  recentBatches: mockBatches,
  recentGraphChanges: [
    "Project Aurora now uses Neo4j",
    "Sarah Chen leads Platform Team",
    "Landscape Frontend uses Cosmograph",
  ],
};

export const mockGraphSummary: GraphSummary = {
  limit: 200,
  relevanceBasis: "Showing the most highly connected entities first.",
  nodes: [
    {
      id: "entity-project-aurora",
      label: "Project Aurora",
      type: "Project",
      degree: 18,
    },
    {
      id: "entity-sarah-chen",
      label: "Sarah Chen",
      type: "Person",
      degree: 15,
    },
    {
      id: "entity-platform-team",
      label: "Platform Team",
      type: "Organization",
      degree: 14,
    },
    { id: "entity-neo4j", label: "Neo4j", type: "Tool", degree: 11 },
  ],
  edges: [
    {
      id: "edge-aurora-sarah",
      source: "entity-project-aurora",
      target: "entity-sarah-chen",
      label: "LED_BY",
      current: true,
    },
    {
      id: "edge-sarah-platform",
      source: "entity-sarah-chen",
      target: "entity-platform-team",
      label: "LEADS",
      current: true,
    },
    {
      id: "edge-aurora-neo4j",
      source: "entity-project-aurora",
      target: "entity-neo4j",
      label: "USES",
      current: true,
    },
  ],
};

export const mockSources: SourceDocument[] = [
  {
    id: "source-aurora-brief",
    title: "aurora-brief.md",
    sourceType: "markdown",
    importedAt: "2026-05-31T18:05:00Z",
    batchId: "batch-aurora-docs",
    provenance: {
      chunkCount: 9,
      entityCount: 6,
      factCount: 11,
    },
  },
  {
    id: "source-session-alpha",
    title: "session-alpha-selected-turns",
    sourceType: "conversation",
    importedAt: "2026-05-31T17:23:00Z",
    batchId: "batch-agent-capture",
    provenance: {
      chunkCount: 5,
      entityCount: 3,
      factCount: 4,
    },
  },
];

export const mockAgentSessions: AgentSession[] = [
  {
    id: "session-alpha",
    title: "Frontend planning session",
    startedAt: "2026-05-31T16:58:00Z",
    turnCount: 62,
    selectedTurnCount: 9,
    explicitRememberCount: 2,
  },
];

export const mockQueryResult: QueryMemoryResult = {
  query: "Who is connected to Project Aurora?",
  reinforce: false,
  results: [
    {
      entityId: "entity-platform-team",
      name: "Platform Team",
      type: "Organization",
      score: 0.91,
      path: {
        nodes: [
          {
            id: "entity-project-aurora",
            label: "Project Aurora",
            type: "Project",
          },
          { id: "entity-sarah-chen", label: "Sarah Chen", type: "Person" },
          {
            id: "entity-platform-team",
            label: "Platform Team",
            type: "Organization",
          },
        ],
        edges: [
          {
            id: "edge-aurora-sarah",
            label: "LED_BY",
            source: "entity-project-aurora",
            target: "entity-sarah-chen",
          },
          {
            id: "edge-sarah-platform",
            label: "LEADS",
            source: "entity-sarah-chen",
            target: "entity-platform-team",
          },
        ],
      },
    },
  ],
  chunks: [
    {
      id: "chunk-aurora-brief-1",
      sourceTitle: "aurora-brief.md",
      text: "Project Aurora is led by Sarah Chen, who leads the Platform Team.",
      score: 0.88,
    },
  ],
};

export const mockSettingsSummary: SettingsSummary = {
  api: {
    baseUrl: "http://localhost:8000",
    cors: "configurable",
    health: "ok",
  },
  auth: {
    status: "connected",
    scope: "frontend",
    clientId: "landscape-frontend-mock",
  },
  providers: providerStatus,
  models: {
    extractionModel: "llama3.1:8b",
    embeddingModel: "nomic-embed-text",
  },
};
