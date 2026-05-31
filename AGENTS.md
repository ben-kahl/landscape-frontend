# Landscape Frontend Agent Guide

## Product Role

This repository is the frontend control plane for Landscape. The UI must manage
and visualize a user's Landscape memory network, but it must not become a
second memory backend.

Landscape's source-of-truth services live in the sibling backend repository:

- `/home/kahlb/Documents/landscape`
- FastAPI service for ingestion, query, auth, hooks, and MCP
- Neo4j for graph memory
- Qdrant for vector memory
- Ollama/local models for extraction and embeddings

The frontend should talk to Landscape through explicit HTTP APIs only. Do not
connect the browser directly to Neo4j, Qdrant, Ollama, local filesystems, or
provider APIs except where a provider's browser picker flow requires it.

## V1 Product Direction

V1 is a local single-user control plane. It should be structured so hosted
multi-user support can be added later, but v1 should not implement accounts,
tenant isolation, team sharing, or background cloud sync.

The approved v1 center of gravity is:

1. Dashboard home with ingestion-centered quick actions and memory overview.
2. Graph workbench as a first-class adjacent workflow.
3. Source/provenance and agent-memory management as supporting workflows.

Top-level app areas:

- `Dashboard`: graph health overview, stack/provider status, recent batches,
  recent graph changes, and a `Start ingestion` action that links to `Ingest`.
- `Ingest`: local file/folder upload, Google Drive picker import, OneDrive
  picker import, queue/progress, batch results, extraction failures.
- `Graph`: one workbench with three modes: readable neighborhood view,
  whole-memory map, and explain/provenance path view.
- `Sources`: documents, imported batches, extracted chunks, provenance, and
  source-level graph links.
- `Agent Memory`: captured conversations, explicit remembered facts,
  salience-selected turns, and session history.
- `Settings`: local API URL, auth state, Landscape stack health, model/config
  display.

## Scope Boundaries

Use picker-based Google Drive and OneDrive import for v1:

- User opens provider picker.
- User selects files or folders.
- Backend downloads/converts selected files.
- Backend ingests through the normal Landscape pipeline.

Do not implement background cloud-drive sync in v1. Avoid watch loops,
long-lived sync daemons, provider webhooks, or conflict resolution for remote
file changes unless a later spec explicitly adds them.

Provider integrations are backend capabilities first. The frontend should show
Google Drive and OneDrive controls as configuration-aware disabled controls
until the backend reports that provider import is available.

The frontend may display ingestion batches, graph deltas, conflicts,
supersession events, duplicate-entity warnings, and source provenance, but the
backend remains responsible for extraction, normalization, graph writes,
retrieval, and graph export APIs.

No destructive database mutation in v1: do not add hard delete, rollback,
successful-source reingest, or agent-memory edit/delete UI unless the backend
has explicit correction/retraction semantics.

## Core Stack

- Build/runtime: static Vite SPA. The frontend runs independently from
  Landscape FastAPI; FastAPI remains API-only.
- Package manager: `pnpm`.
- UI framework: React, TypeScript, and React Router.
- UI primitives: shadcn/ui with Tailwind CSS and CSS variables. Keep the visual
  design restrained and operational.
- Icons: `lucide-react`.
- Server state: TanStack Query.
- API contracts: target generated TypeScript types from the backend OpenAPI
  schema. Mocked adapters are allowed before backend endpoints exist, but views
  must consume the same `LandscapeApi` interface.
- HTTP mocks: MSW.
- SSE: one global typed event stream from the backend, consumed through a small
  event-stream abstraction. Use it for ingestion first and expand consistently.
- Graph rendering: Cosmograph only, wrapped behind app-owned graph components
  so views do not depend on renderer-specific data shapes.
- Auth: OAuth 2.1 Authorization Code + PKCE from the start using a standards
  library, not hand-rolled protocol code. Use `oauth4webapi` unless a later
  implementation plan finds a concrete incompatibility.
- OAuth scope: frontend should request `frontend` only by default. Do not
  request `agent` or `graph_query` for normal UI usage.
- Token storage: localStorage is acceptable for v1 local single-user usage.
- Preferences: localStorage may store UI preferences only, such as API origin,
  theme, graph mode, or sidebar state. Do not store backend data there.
- Tests: Vitest, Testing Library, and Playwright.
- Lint/format: ESLint + Prettier with Tailwind class sorting.

## Route Shape

- `/`: authenticated dashboard; unauthenticated users see a simple
  "Welcome to Landscape" connection screen.
- `/oauth/callback`: OAuth redirect callback.
- `/ingest`: upload/import controls, active queue, batch history, batch detail.
- `/graph`: graph workbench.
- `/sources`: source library and source detail routes.
- `/agent-memory`: read-only agent memory sessions and provenance.
- `/settings`: connection, OAuth, provider, diagnostics, and stack health.

Use React Router nested routes where useful, but keep top-level navigation
limited to Dashboard, Ingest, Graph, Sources, Agent Memory, and Settings.

## Design Principles

- Treat ingestion batches as the user-visible unit of work.
- Every displayed fact should be able to answer "where did this come from?"
- Make graph views readable before making them visually impressive.
- Prefer explicit modes over overloaded graph controls.
- Surface memory health: extraction failures, stale sources, duplicate
  entities, disconnected components, superseded facts, and stack status.
- Preserve a clean API-client boundary so the local app can evolve into a
  hosted app without rewriting the UI around direct database access.
- Default graph views to current/live facts. Historical/superseded facts require
  an explicit toggle.
- Retrieval playground queries must send `reinforce=false` by default.
- Whole-memory graph load should be capped initially around 200 highly
  connected/relevant entities and clearly label what is being shown.
- Use automatic force-based graph layout only in v1. Do not persist graph node
  positions.
- Provide non-canvas equivalents for graph information through side panels,
  tables, and search/results lists.
- Use tables for dense operational lists and cards for high-level summaries.

## Implementation Expectations

- Follow existing repo conventions once the frontend stack is scaffolded.
- Keep UI state separate from API transport code.
- Prefer typed API clients and typed view models for Landscape responses.
- Include loading, empty, error, and partial-failure states for ingestion and
  graph views.
- Require accessible keyboard navigation, visible focus states, semantic
  tables/forms, non-color-only status indicators, and accessible upload
  controls.
- Canonical verification commands should include `pnpm lint`,
  `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, and
  `pnpm build`.
- Do not commit local `.superpowers/` brainstorming artifacts.
