import { defineConfig } from 'tsup';

export default defineConfig([
  // Main build configuration
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    sourcemap: true,
    treeshake: true,
    splitting: false,
    minify: false,
    target: 'es2020',
    outDir: 'dist',
    external: ['react', 'react-dom', 'next'],
    bundle: true,
    
    // Enable tree-shaking and module splitting
    esbuildOptions(options) {
      options.treeShaking = true;
      options.mangleProps = /^_/;
    },
  },
  
  // Separate builds for individual components (for better tree-shaking)
  {
    entry: {
      'core/index': 'src/core/index.ts',
      'ui/index': 'src/ui/index.ts',
      'services/index': 'src/core/services/index.ts',
      'security/index': 'src/core/security.ts',
    },
    format: ['esm'],
    dts: true,
    clean: false,
    sourcemap: true,
    treeshake: true,
    minify: false,
    target: 'es2020',
    outDir: 'dist',
    external: ['react', 'react-dom', 'next'],
    
    esbuildOptions(options) {
      options.treeShaking = true;
    },
  },
  
  // Minified production build
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: false,
    clean: false,
    sourcemap: false,
    treeshake: true,
    minify: true,
    target: 'es2020',
    outDir: 'dist/min',
    external: ['react', 'react-dom', 'next'],
    
    esbuildOptions(options) {
      options.treeShaking = true;
      options.drop = ['console', 'debugger'];
      options.legalComments = 'none';
    },
  }
]);