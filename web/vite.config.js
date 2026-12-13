import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Builds into the repo root, which GitHub Pages serves. public/ (fonts, setup.md, install.sh) is copied as is.
export default defineConfig({ plugins: [react()], build: { outDir: "..", emptyOutDir: false, chunkSizeWarningLimit: 900 } });
