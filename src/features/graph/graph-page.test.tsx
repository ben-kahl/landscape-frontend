import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { LandscapeApi } from "@/api/landscape-api";
import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { GraphPage } from "./graph-page";

function renderGraph(api: LandscapeApi = createMockLandscapeApi()) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <GraphPage api={api} />
    </QueryClientProvider>,
  );
}

describe("GraphPage", () => {
  it("shows graph modes, historical toggle, and capped relevance copy", async () => {
    renderGraph();

    expect(
      await screen.findByText(/highly connected entities/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: /neighborhood/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: /whole-memory map/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: /include historical/i }),
    ).not.toBeChecked();
  });

  it("submits retrieval playground queries without reinforcement by default", async () => {
    const api = createMockLandscapeApi();
    const querySpy = vi.spyOn(api, "queryMemory");
    renderGraph(api);

    await userEvent.type(
      screen.getByLabelText(/retrieval query/i),
      "Project Aurora",
    );
    await userEvent.click(
      screen.getByRole("button", { name: /run retrieval/i }),
    );

    expect(querySpy).toHaveBeenCalledWith({
      text: "Project Aurora",
      reinforce: false,
    });
    expect(
      (await screen.findAllByText(/Platform Team/i)).length,
    ).toBeGreaterThan(0);
  });
});
