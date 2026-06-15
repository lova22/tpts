import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { copyFileSync, mkdirSync } from "fs";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "copy-extension-manifest",
      closeBundle() {
        const outDir = path.resolve(import.meta.dirname, "dist/extension");
        mkdirSync(outDir, { recursive: true });
        copyFileSync(
          path.resolve(import.meta.dirname, "src/extension/manifest.json"),
          path.resolve(outDir, "manifest.json"),
        );
      },
    },
  ],
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/extension"),
    emptyOutDir: true,
    minify: true,
    rollupOptions: {
      input: {
        content: path.resolve(import.meta.dirname, "src/content/index.tsx"),
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "[name]-[hash].js",
        assetFileNames: "[name].[ext]",
        format: "iife",
        inlineDynamicImports: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
    dedupe: ["react", "react-dom"],
  },
});
