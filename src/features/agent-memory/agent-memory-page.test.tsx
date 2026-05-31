import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { AgentMemoryPage } from "./agent-memory-page";

describe("AgentMemoryPage", () => {
  it("shows read-only captured conversation sessions", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <AgentMemoryPage api={createMockLandscapeApi()} />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText(/frontend planning session/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/read-only/i)).toBeInTheDocument();
  });
});
