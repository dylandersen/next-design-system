import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    cssCodeSplit: false,
    lib: {
      entry: {
        index: path.resolve(__dirname, 'src/index.ts'),
        'tokens/index': path.resolve(__dirname, 'src/tokens/index.ts'),
        'layout/index': path.resolve(__dirname, 'src/layout/index.ts'),
        'primitives/index': path.resolve(__dirname, 'src/primitives/index.ts'),
        'parts/index': path.resolve(__dirname, 'src/parts/index.ts'),
        'charts/index': path.resolve(__dirname, 'src/charts/index.ts'),
        'patterns/index': path.resolve(__dirname, 'src/patterns/index.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react', 'd3', 'd3-sankey'],
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'styles/all.css';
          }
          return 'assets/[name][extname]';
        },
      },
    },
  },
});
