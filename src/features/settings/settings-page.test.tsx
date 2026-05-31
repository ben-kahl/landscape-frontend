import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { SettingsPage } from "./settings-page";

describe("SettingsPage", () => {
  it("shows connection, frontend scope, provider, and model diagnostics", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <SettingsPage api={createMockLandscapeApi()} />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText("http://localhost:8000"),
    ).toBeInTheDocument();
    expect(screen.getByText(/frontend/)).toBeInTheDocument();
    expect(screen.getByText(/Google Drive/)).toBeInTheDocument();
    expect(screen.getByText(/llama3.1:8b/)).toBeInTheDocument();
  });
});
