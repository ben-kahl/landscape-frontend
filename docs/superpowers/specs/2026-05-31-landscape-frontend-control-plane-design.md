# Landscape Frontend Control Plane Design

## Summary

Build a local single-user frontend web UI for Landscape. The UI is a control
plane only: it manages ingestion, visualizes graph memory, inspects sources,
and surfaces agent-memory state through explicit Landscape HTTP APIs. It does
not become a second memory backend and does not connect directly to Neo4j,
Qdrant, Ollama, or local storage.

V1 uses a dashboard-first product structure with ingestion as the primary
workflow. Authenticated users land on a dashboard with graph health, stack
status, recent activity, and a clear path into ingestion. The dedicated ingest
workspace owns local file/folder upload, provider import controls, active
queues, batch history, progress, extraction results, graph deltas, and source
provenance.

## Goals

- Provide file and directory upload for Landscape ingestion.
- Provide picker-based Google Drive and OneDrive import controls that are ready
  to wire to backend provider import support.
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
- Raw Cypher console or graph database administration.
- Destructive batch/source rollback, hard delete, successful-source reingest, or
  agent-memory edit/delete flows.
- Pre-commit approval/rejection of extracted facts before ingestion.
- Persistent client-side database for backend data.

## App Structure

The app shell has six top-level areas:

- `Dashboard`: home route at `/` with graph health metrics, stack/provider
  status, recent batches, recent graph changes, and a `Start ingestion` action
  that links to `/ingest?intent=upload`.
- `Ingest`: local upload, directory upload, Drive/OneDrive picker import
  controls, ingestion queue, active progress, batch history, and batch results.
- `Graph`: graph workbench with neighborhood, whole-memory map, and
  explain/provenance path modes.
- `Sources`: document/import library with source details, extracted chunks,
  linked facts, and provenance inspection.
- `Agent Memory`: captured conversations, explicit remembers, salience-selected
  turns, and session history.
- `Settings`: local API URL, auth status, stack health, and model/config
  display.

## Components

### Connection And Auth Screen

Unauthenticated users see a simple "Welcome to Landscape" connection page. It
contains:

- Landscape API URL field, defaulting to `http://localhost:8000`.
- Connection and `/healthz` status.
- OAuth discovery status.
- `Connect to Landscape` action.
- Clear error details for unreachable API, CORS failure, missing OAuth metadata,
  registration failure, callback failure, token refresh failure, and auth
  revocation.

The frontend uses OAuth 2.1 Authorization Code + PKCE from the start. It should
use a standards library (`oauth4webapi` unless implementation uncovers a
concrete blocker), not hand-rolled protocol code. The app dynamically registers
as a public client on first connection, registers the current origin plus
`/oauth/callback` as its redirect URI, requests the `frontend` scope by
default, stores tokens in localStorage for v1, and supports refresh and
revocation/logout.

### Dashboard

Dashboard is the authenticated home route at `/`. It is an overview, not a
duplicate ingest workspace. It contains:

- Graph health card with individual metrics only, not a composite score.
- Stack/provider status card.
- Recent batches and recent graph changes.
- Provider availability summary for Google Drive and OneDrive.
- `Start ingestion` action linking to `/ingest?intent=upload`; the ingest page
  should focus or highlight the upload area rather than auto-opening the native
  file picker.

Graph health in v1 means interpretable signals that help the user judge whether
memory ingestion produced a useful, inspectable graph:

- Coverage: documents, chunks, entities, live relationships.
- Connectivity: connected entity percentage, largest connected component size,
  isolated entities count.
- Ingestion quality: failed files, skipped files, extraction failures,
  partial-success batches.
- Duplication risk: possible duplicate entities or alias-heavy clusters when
  backend support exists.
- Temporal/audit activity: superseded facts count and recent supersession
  events.
- Source freshness: recent batches and last successful ingest time.
- Stack readiness: API, Neo4j, Qdrant, Ollama/model health.

### Ingest Workspace

The ingest workspace owns ingestion operations. It contains:

- Local file dropzone with multi-file upload.
- Directory upload where browser support allows `webkitdirectory`.
- Google Drive picker action, disabled with a clear configuration/status reason
  until backend provider import is available.
- OneDrive picker action, disabled with a clear configuration/status reason
  until backend provider import is available.
- Ingestion queue grouped by batch.
- Per-file state: pending, converting, extracting, persisted, failed, skipped.
- Batch summary: documents processed, entities created/reinforced,
  relationships created/reinforced/superseded, chunks created, failures.
- Graph delta panel for newly created entities, changed relationships,
  supersession events, duplicate warnings, and extraction failures.
- Next actions: inspect graph, review sources, retry failures, open query
  playground.
- Retry failed files only. Do not add arbitrary reingest of successful sources
  in v1.

### Graph Workbench

Graph is one workbench with three explicit modes:

- Neighborhood: search/select an entity and view its 1-3 hop neighborhood with
  filters for entity type, relationship type, historical/current facts, and hop
  depth.
- Whole-memory map: overview of graph clusters, density, disconnected
  components, entity-type distribution, and zoomable exploration. The initial
  whole-memory query should be capped around 200 highly connected/relevant
  entities and clearly label what is being shown.
- Explain/provenance path: start from a query result, fact, or selected path and
  show the entity path, relationship metadata, supporting assertions, source
  chunks, and source document links.

The graph canvas consumes backend-provided graph export/neighborhood data. The
frontend may run layout and filtering, but it must not query Neo4j directly.
Graph rendering uses Cosmograph only for v1, wrapped behind app-owned graph
components. V1 uses automatic force-based layouts and does not persist graph
node positions. Normal graph views show current/live facts by default;
historical/superseded facts require an explicit toggle. Every visual graph
selection must have a non-canvas equivalent in a side panel, table, or
search/results list.

### Retrieval Playground

The graph workbench includes a compact retrieval playground. It calls the
backend query endpoint, shows ranked entities/chunks/paths, and can open the
explain/provenance graph mode. It is an inspection tool, not a chat interface.
Frontend playground queries must set `reinforce=false` by default.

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

Agent Memory surfaces non-document memory flows as a read-only v1 view:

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

## Stack Decisions

- Frontend shape: separate static Vite SPA. FastAPI remains API-only.
- Package manager: `pnpm`.
- Framework: React, TypeScript, React Router.
- Styling and components: shadcn/ui, Tailwind CSS, CSS variables, restrained v1
  theme, light/dark support defaulting to system.
- Icons: `lucide-react`.
- Server state: TanStack Query.
- HTTP mocks: MSW.
- Event stream: a single global SSE stream consumed through a small
  `EventStreamClient` abstraction.
- Graph rendering: Cosmograph only for v1.
- Auth library: `oauth4webapi` unless implementation uncovers a concrete
  incompatibility.
- Runtime validation: generated OpenAPI TypeScript types for normal backend
  contracts; zod only for loose external/browser boundaries such as
  localStorage preferences, provider picker payloads, or SSE event envelopes
  until generated schemas exist.
- Testing: Vitest, Testing Library, Playwright.
- Lint/format: ESLint + Prettier, including Tailwind class sorting.
- TypeScript: strict mode from the start.

## Backend API Needs

The existing backend already has core endpoints:

- `POST /ingest`
- `POST /query`
- `GET /healthz`
- OAuth-protected access for agent APIs

V1 frontend needs additional UI-oriented endpoints or equivalent API support:

- Add `frontend` OAuth scope and require it for normal frontend APIs.
- Add configurable CORS allowed origins for the static frontend origin.
- Create/list/read ingestion batches.
- Upload files and directories as multipart/form-data.
- Import selected Google Drive/OneDrive files server-side after picker
  selection.
- Expose one global typed SSE stream, e.g. `GET /events`, with backend-defined
  event schemas. Ingestion events are the first consumer.
- List sources/documents with pagination and filters.
- Read source details, chunks, extracted facts, and provenance.
- Fetch graph neighborhoods by entity id/name and hop depth.
- Fetch capped whole-graph summaries/exports ranked by connectedness or other
  visible relevance basis.
- Fetch explain-path data for query results or selected facts.
- Fetch health summary across FastAPI, Neo4j, Qdrant, Ollama, and configured
  models, plus graph health metrics.
- Report Google Drive and OneDrive provider availability/configuration.

Use resource-oriented endpoint names rather than `/ui/*`, such as
`/ingest/batches`, `/sources`, `/graph/neighborhood`, `/graph/summary`,
`/events`, and `/health/summary`.

## Data Flow

### Local Upload

1. User drops files or chooses a directory in the browser.
2. Frontend creates an ingestion batch.
3. Frontend uploads files to the backend with source metadata.
4. Backend converts supported formats, runs the normal Landscape ingestion
   pipeline, writes Neo4j/Qdrant state, and records batch events.
5. Frontend subscribes to the global SSE stream and updates/invalidate queries
   from typed ingestion events.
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
- CORS failure: show a specific CORS/configuration error on the connection page.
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
- Provider unavailable/unconfigured: keep provider controls disabled with a
  concise reason and link to Settings/diagnostics.
- SSE disconnected: show degraded live-update status and fall back to query
  invalidation/retry behavior where possible.

## Accessibility

- Top-level navigation, dialogs, tabs, forms, tables, and upload controls must
  be keyboard reachable.
- Visible focus states are required.
- Status indicators must not rely on color alone.
- Tables and forms should use semantic HTML through shadcn primitives.
- Graph canvas interactions must be mirrored in side panels, search/results
  lists, and inspectable text content.
- Drag/drop upload must have an equivalent file picker control.

## Testing Strategy

- Unit test API client request/response mapping and error normalization.
- Unit test ingestion queue state transitions.
- Unit test OAuth connection/auth state transitions around the library wrapper.
- Unit test SSE event handling and query invalidation/patching.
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
- Canonical verification commands: `pnpm lint`, `pnpm format:check`,
  `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, and `pnpm build`.

## Implementation Decisions

- Frontend stack: React, TypeScript, and Vite. Use a typed API client and keep
  transport code separate from view state.
- Styling: use shadcn/ui with Tailwind CSS and CSS variables. Keep v1 simple,
  consistent, and low-frills.
- Icons: use `lucide-react`.
- Server state: use TanStack Query for API fetches, caching, loading states,
  and invalidation.
- Graph rendering: use Cosmograph for graph visualization.
- Ingestion progress: use the global SSE event stream. Do not implement a
  polling-first model.
- Backend endpoints: frontend implementation should begin with mocked API
  adapters for the UI-oriented endpoints listed above, then wire to real
  backend endpoints as they are added.
- Provider pickers: scaffold Google Drive and OneDrive picker buttons behind
  availability/config checks. If credentials or backend import endpoints are
  missing, show a clear disabled/configuration state rather than a dead button.
- First implementation milestone: frontend scaffolding and mocked API/SSE
  contracts only. Backend changes should follow in a separate plan once the UI
  contract is clear.
