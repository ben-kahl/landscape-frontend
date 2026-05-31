import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { createAppRouter } from "./router";

describe("app router", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function renderRouter(initialPath = "/") {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        {createAppRouter({ initialPath })}
      </QueryClientProvider>,
    );
  }

  it("shows the welcome connection screen for unauthenticated users", () => {
    renderRouter("/");

    expect(
      screen.getByRole("heading", { name: /welcome to landscape/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/landscape api url/i)).toHaveValue(
      "http://localhost:8000",
    );
    expect(
      screen.getByRole("button", { name: /connect to landscape/i }),
    ).toBeInTheDocument();
  });

  it("shows authenticated top-level navigation", () => {
    window.localStorage.setItem(
      "landscape.auth",
      JSON.stringify({ accessToken: "test-token" }),
    );

    renderRouter("/");

    expect(
      screen.getByRole("heading", { name: /dashboard/i }),
    ).toBeInTheDocument();
    for (const label of [
      "Dashboard",
      "Ingest",
      "Graph",
      "Sources",
      "Agent Memory",
      "Settings",
    ]) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    }
  });
});
