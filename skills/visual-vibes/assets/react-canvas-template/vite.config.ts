import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the built app works when opened from a docs/ subpath or
// served from any static host (GitHub Pages project sites included).
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 5178, open: true },
  build: { outDir: "dist", sourcemap: false },
});
