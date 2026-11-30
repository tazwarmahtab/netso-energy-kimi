import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [inspectAttr(), react()],
  server: {
    // Bind to all interfaces so the sandboxed preview proxy can reach the dev
    // server. `host: true` did the same but was easy to pair with a wildcard
    // Host allowlist; keep the binding explicit instead.
    host: "0.0.0.0",
    port: 3000,
    // Vite already allows localhost and IP literals. Add only the preview
    // proxy suffix — `allowedHosts: true` would accept any Host header.
    allowedHosts: [".e2b.app"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
