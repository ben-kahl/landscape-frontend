import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createAppRouter } from "@/app/router";
import { ThemeProvider } from "@/app/theme";
import "@/styles/globals.css";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        {createAppRouter()}
      </QueryClientProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
