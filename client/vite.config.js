import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// agar tum chaho to proxy use kar sakti ho taki har jagah baseURL na likhna pade
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": "http://localhost:8080", // frontend → backend direct proxy
    },
  },
  optimizeDeps: {
    exclude: [
      "@codemirror/state",
      "@codemirror/view",
      "@codemirror/commands",
      "@codemirror/lang-html",
      "@codemirror/lang-css",
      "@codemirror/lang-javascript",
      "@lezer/highlight",
    ],
  },
});
