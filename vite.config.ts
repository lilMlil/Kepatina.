import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

// Pure client-side app: Vite builds static files into /dist,
// and Capacitor wraps them into an Android / iOS application.
// Serve worker, engine and models locally in both Vite and Capacitor.
const ocr = path.resolve(__dirname, "public/ocr");
mkdirSync(ocr, { recursive: true });
for (const file of [
  "tesseract.js/dist/worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  ...["eng", "fra", "rus", "lav"].map(
    (code) => `@tesseract.js-data/${code}/4.0.0_best_int/${code}.traineddata.gz`,
  ),
]) {
  copyFileSync(path.resolve(__dirname, "node_modules", file), path.join(ocr, path.basename(file)));
}
export default defineConfig({
  base: "./",
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  build: { outDir: "dist", sourcemap: false },
  server: { host: true, port: 5173 },
});
