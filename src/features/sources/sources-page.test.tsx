import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { SourcesPage } from "./sources-page";

describe("SourcesPage", () => {
  it("shows source provenance in a table", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <SourcesPage api={createMockLandscapeApi()} />
      </QueryClientProvider>,
    );

    expect(await screen.findByText("aurora-brief.md")).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: /facts/i }),
    ).toBeInTheDocument();
  });
});
