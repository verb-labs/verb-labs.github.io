import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// Builds the static site into the repo root, which GitHub Pages serves. public/ (fonts, setup.md, install.sh) is
// copied there as is; emptyOutDir stays off so the root's other files (README, web/) are left alone.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { outDir: "..", emptyOutDir: false, assetsDir: "assets" },
});
