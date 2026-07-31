import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  outDir: "outputs/dist",
  // Hampir semua komponen ui-kit interaktif (hooks/state/context), jadi seluruh
  // bundle ditandai client module. Wajib untuk Next.js App Router: tanpa ini
  // bundle dianggap modul server (app-rsc) dan dependency seperti
  // react-hook-form ter-resolve ke export condition "react-server" yang tidak
  // punya Controller/FormProvider → "Export Controller doesn't exist".
  banner: { js: '"use client";' },
});
