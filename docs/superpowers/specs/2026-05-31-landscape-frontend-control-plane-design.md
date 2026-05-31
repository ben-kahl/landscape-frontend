# Landscape Frontend Control Plane Design

## Summary

Build a local single-user frontend web UI for Landscape. The UI is a control
plane only: it manages ingestion, visualizes graph memory, inspects sources,
and surfaces agent-memory state through explicit Landscape HTTP APIs. It does
not become a second memory backend and does not connect directly to Neo4j,
Qdrant, Ollama, or local storage.

V1 uses an ingestion-first product structure. Users land on an ingestion
dashboard, add local files/folders or selected Google Drive/OneDrive files, see
progress and extraction results, then inspect graph deltas, source provenance,
and memory health.

## Goals

- Provide file and directory upload for Landscape ingestion.
- Provide picker-based Google Drive and OneDrive import.
- Visualize the user's current Landscape memory graph.
- Make ingestion batches inspectable: status, failures, extracted entities,
  extracted relationships, chunks, conflicts, and graph deltas.
- Make provenance first-class so each visible fact can point back to source
  documents, chunks, or captured conversation turns.
- Keep v1 local and single-user while preserving clean boundaries for a later
  hosted multi-user product.

## Non-Goals

- Hosted multi-user accounts, teams, sharing, or tenant isolation.
- Background Google Drive or OneDrive sync.
- Provider webhooks, remote change detection, or sync conflict resolution.
- Browser-side direct access to Neo4j, Qdrant, Ollama, or arbitrary local files.
- Reimplementing extraction, entity resolution, retrieval, or graph persistence
  in the frontend.

## App Structure

The app shell has five top-level areas:

- `Ingest`: landing page for local upload, directory upload, Drive/OneDrive
  picker import, ingestion queue, progress, and batch results.
- `Graph`: graph workbench with neighborhood, whole-memory map, and
  explain/provenance path modes.
- `Sources`: document/import library with source details, extracted chunks,
  linked facts, and provenance inspection.
- `Agent Memory`: captured conversations, explicit remembers, salience-selected
  turns, and session history.
- `Settings`: local API URL, auth status, stack health, and model/config
  display.

## Components

### Ingest Dashboard

The ingest dashboard is the v1 home screen. It contains:

- Local file dropzone with multi-file upload.
- Directory upload where browser support allows `webkitdirectory`.
- Google Drive picker action.
- OneDrive picker action.
- Ingestion queue grouped by batch.
- Per-file state: pending, converting, extracting, persisted, failed, skipped.
- Batch summary: documents processed, entities created/reinforced,
  relationships created/reinforced/superseded, chunks created, failures.
- Graph delta panel for newly created entities, changed relationships,
  supersession events, duplicate warnings, and extraction failures.
- Next actions: inspect graph, review sources, retry failures, open query
  playground.

### Graph Workbench

Graph is one workbench with three explicit modes:

- Neighborhood: search/select an entity and view its 1-3 hop neighborhood with
  filters for entity type, relationship type, historical/current facts, and hop
  depth.
- Whole-memory map: overview of graph clusters, density, disconnected
  components, entity-type distribution, and zoomable exploration. It should
  prioritize readability over showing every edge at once.
- Explain/provenance path: start from a query result, fact, or selected path and
  show the entity path, relationship metadata, supporting assertions, source
  chunks, and source document links.

The graph canvas consumes backend-provided graph export/neighborhood data. The
frontend may run layout and filtering, but it must not query Neo4j directly.

### Sources

Sources gives users an auditable library of what Landscape has learned from:

- Documents from local upload and provider import.
- Import batches and their original source metadata.
- Captured conversation-derived documents.
- Source detail view with chunks, extracted entities, extracted facts, ingestion
  timestamps, source type, and provenance links.
- Source-level actions: reingest, retry failed conversion, open related graph,
  and inspect extracted chunks.

### Agent Memory

Agent Memory surfaces non-document memory flows:

- Captured conversations grouped by session.
- Salience-selected turns that became persistent memory.
- Explicit `remember` writes.
- Conversation history and session provenance.
- Filters for role, session, date, selected/not selected, and source of memory.

### Settings And Health

Settings exposes local operational state:

- Landscape API base URL and connection status.
- Auth state and token/session status.
- `/healthz` status plus Neo4j, Qdrant, Ollama, and model/config summaries from
  backend health APIs.
- Version/config display for debugging local setup.

## Backend API Needs

The existing backend already has core endpoints:

- `POST /ingest`
- `POST /query`
- `GET /healthz`
- OAuth-protected access for agent APIs

V1 frontend needs additional UI-oriented endpoints or equivalent API support:

- Create/list/read ingestion batches.
- Upload files and directories as multipart/form-data.
- Import selected Google Drive/OneDrive files server-side after picker
  selection.
- Stream or poll batch progress.
- List sources/documents with pagination and filters.
- Read source details, chunks, extracted facts, and provenance.
- Fetch graph neighborhoods by entity id/name and hop depth.
- Fetch whole-graph summaries and sampled/clustered graph exports.
- Fetch explain-path data for query results or selected facts.
- Fetch health summary across FastAPI, Neo4j, Qdrant, Ollama, and configured
  models.

## Data Flow

### Local Upload

1. User drops files or chooses a directory in the browser.
2. Frontend creates an ingestion batch.
3. Frontend uploads files to the backend with source metadata.
4. Backend converts supported formats, runs the normal Landscape ingestion
   pipeline, writes Neo4j/Qdrant state, and records batch events.
5. Frontend polls or subscribes to progress.
6. User reviews batch summary, failures, graph deltas, and source provenance.

### Drive Picker Import

1. User opens Google Drive or OneDrive picker.
2. User selects files/folders.
3. Frontend sends selected provider file metadata and access context to backend.
4. Backend downloads selected files, converts them, and ingests them through the
   normal pipeline.
5. Frontend displays the same batch and graph-delta UI as local upload.

No background sync happens after this import.

### Graph Exploration

1. User searches for an entity, opens a graph delta, opens a source-linked fact,
   or opens a query result.
2. Frontend requests graph data from the backend.
3. Backend returns typed nodes, edges, paths, relationship metadata,
   current/historical state, and provenance identifiers.
4. Frontend lays out the graph and renders side panels for selected nodes,
   edges, facts, chunks, and sources.

## Error Handling

- Local API unreachable: show connection setup and health troubleshooting.
- Auth expired or missing: show reconnect/sign-in state without losing pending
  local selections.
- Unsupported file type: mark file skipped with reason and keep processing the
  rest of the batch.
- Conversion failure: mark file failed, expose error detail, and allow retry.
- Extraction/model failure: mark file failed or partially failed, preserve
  source metadata, and allow retry.
- Provider picker cancellation: close picker and leave batch unchanged.
- Provider download failure: mark only affected files failed.
- Partial ingestion success: show batch as completed with failures, not as a
  total failure.
- Graph too large: switch whole-map view to clustered or sampled mode and offer
  filters.
- Empty memory graph: show upload/import actions and an optional seed/demo
  action if backend supports it.

## Testing Strategy

- Unit test API client request/response mapping and error normalization.
- Unit test ingestion queue state transitions.
- Component test upload, empty, loading, partial failure, and completed batch
  states.
- Component test graph mode switching and selected node/edge/fact panels.
- Mock provider picker results and verify selected files become backend import
  requests.
- Integration test against mocked Landscape API for ingest dashboard, graph
  workbench, sources, and settings flows.
- Add at least one browser-level smoke test for the primary workflow: open app,
  create an upload batch with mocked API responses, inspect graph delta, and
  open graph workbench.

## Implementation Decisions

- Frontend stack: React, TypeScript, and Vite. Use a typed API client and keep
  transport code separate from view state.
- Styling: use app-local CSS first. Add a component library only if repeated UI
  patterns become expensive enough to justify the dependency.
- Icons: use `lucide-react`.
- Server state: use TanStack Query for API fetches, caching, loading states,
  and polling.
- Graph rendering: use Cytoscape.js for graph visualization because the core
  UI is an entity relationship network, not a node-editor canvas.
- Ingestion progress: start with polling because the current backend does not
  expose streaming progress. Keep the API client shaped so SSE can replace
  polling later without rewriting the views.
- Backend endpoints: frontend implementation should begin with mocked API
  adapters for the UI-oriented endpoints listed above, then wire to real
  backend endpoints as they are added.
- Provider pickers: scaffold Google Drive and OneDrive picker buttons behind
  availability/config checks. If credentials or backend import endpoints are
  missing, show a clear disabled/configuration state rather than a dead button.
