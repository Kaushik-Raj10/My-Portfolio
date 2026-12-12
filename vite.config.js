import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  esbuild: { jsx: "automatic" },
  build: {
    // Embed local fonts so the standalone preview can open without Wi-Fi.
    assetsInlineLimit: 262144,
    modulePreload: false,
  },
});