import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ isSsrBuild }) => ({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: isSsrBuild
    ? {
        outDir: '.ssr-temp',
        emptyOutDir: true,
        ssr: path.resolve(__dirname, 'src/ssr-entry.tsx'),
      }
    : {
        outDir: 'out',
        emptyOutDir: true,
        cssCodeSplit: false,
        assetsInlineLimit: 0,
        rollupOptions: {
          input: path.resolve(__dirname, 'src/client-entry.tsx'),
          output: {
            format: 'iife',
            name: 'AisToArApp',
            entryFileNames: 'assets/app-[hash].js',
            assetFileNames: 'assets/[name]-[hash][extname]',
          },
        },
      },
}));
