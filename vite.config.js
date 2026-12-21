import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // The CSS minifier folds font-stretch into the font shorthand, which browsers reject for variable widths
    cssMinify: false,
    chunkSizeWarningLimit: 700,
  },
});
