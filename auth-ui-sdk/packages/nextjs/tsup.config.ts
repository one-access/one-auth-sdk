import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/middleware.ts', 'src/server.ts', 'src/client.tsx'],
  format: ['esm', 'cjs'],
  dts: true,
  external: ['next', 'react', 'react-dom'],
  banner: {
    js: `"use client";`,
  },
  splitting: false,
  clean: true,
});