import React from "react";
import ReactDOM from "react-dom/client";
import { createAppRouter } from "@/app/router";
import { ThemeProvider } from "@/app/theme";
import "@/styles/globals.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider>{createAppRouter()}</ThemeProvider>
  </React.StrictMode>,
);
