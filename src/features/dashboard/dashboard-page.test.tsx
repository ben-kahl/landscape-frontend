import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { DashboardPage } from "./dashboard-page";

function renderDashboard() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <DashboardPage api={createMockLandscapeApi()} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("DashboardPage", () => {
  it("shows graph health metrics and links to ingestion", async () => {
    renderDashboard();

    expect(await screen.findByText(/156 entities/i)).toBeInTheDocument();
    expect(screen.getByText(/87% connected/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /start ingestion/i }),
    ).toHaveAttribute("href", "/ingest?intent=upload");
  });
});
