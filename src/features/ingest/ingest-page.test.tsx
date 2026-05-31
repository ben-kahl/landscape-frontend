import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { createMockLandscapeApi } from "@/api/mock-landscape-api";
import { IngestPage } from "./ingest-page";

function renderIngest(initialPath = "/ingest") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialPath]}>
        <IngestPage api={createMockLandscapeApi()} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("IngestPage", () => {
  it("highlights upload when opened with upload intent and disables unconfigured providers", async () => {
    renderIngest("/ingest?intent=upload");

    expect(screen.getByTestId("upload-panel")).toHaveAttribute(
      "data-focused",
      "true",
    );
    expect(
      await screen.findByRole("button", { name: /google drive/i }),
    ).toBeDisabled();
    expect(
      await screen.findByRole("button", { name: /onedrive/i }),
    ).toBeDisabled();
    expect(
      await screen.findByText(/aurora planning docs/i),
    ).toBeInTheDocument();
  });
});
