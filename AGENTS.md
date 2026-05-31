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

1. Ingestion dashboard as the landing workflow.
2. Graph workbench as a first-class adjacent workflow.
3. Source/provenance and agent-memory management as supporting workflows.

Top-level app areas:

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

The frontend may display ingestion batches, graph deltas, conflicts,
supersession events, duplicate-entity warnings, and source provenance, but the
backend remains responsible for extraction, normalization, graph writes,
retrieval, and graph export APIs.

## Design Principles

- Treat ingestion batches as the user-visible unit of work.
- Every displayed fact should be able to answer "where did this come from?"
- Make graph views readable before making them visually impressive.
- Prefer explicit modes over overloaded graph controls.
- Surface memory health: extraction failures, stale sources, duplicate
  entities, disconnected components, superseded facts, and stack status.
- Preserve a clean API-client boundary so the local app can evolve into a
  hosted app without rewriting the UI around direct database access.

## Implementation Expectations

- Follow existing repo conventions once the frontend stack is scaffolded.
- Keep UI state separate from API transport code.
- Prefer typed API clients and typed view models for Landscape responses.
- Include loading, empty, error, and partial-failure states for ingestion and
  graph views.
- Do not commit local `.superpowers/` brainstorming artifacts.

