
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Optimize chunk splitting for better caching and reduced unused JS
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-select'],
          supabase: ['@supabase/supabase-js'],
          query: ['@tanstack/react-query'],
          icons: ['lucide-react'],
          charts: ['recharts'],
          forms: ['react-hook-form', '@hookform/resolvers', 'zod'],
          audio: ['@11labs/react'],
          ai: ['openai']
        },
        // Optimize CSS extraction with better caching
        assetFileNames: (assetInfo) => {
          if (!assetInfo.name) {
            return `assets/[name]-[hash][extname]`;
          }
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `img/[name]-[hash][extname]`;
          }
          if (/css/i.test(ext)) {
            return `css/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
        chunkFileNames: (chunkInfo) => {
          return `[name]-[hash].js`;
        },
        entryFileNames: `[name]-[hash].js`,
      },
    },
    // Disable CSS code splitting to reduce render blocking
    cssCodeSplit: false,
    // Optimize minification for smaller bundle sizes
    minify: mode === 'production' ? 'esbuild' : false,
    // Reduce bundle size with modern target
    target: 'es2020',
    // Enable source maps for debugging and SEO optimization
    sourcemap: true,
    // Optimize chunk size warnings
    chunkSizeWarningLimit: 1000,
  },
  css: {
    // Enable CSS optimization
    devSourcemap: mode === 'development',
  },
  // Optimize dependencies pre-bundling
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@supabase/supabase-js',
      '@tanstack/react-query',
      'lucide-react'
    ],
    exclude: [
      // Exclude heavy libraries that are conditionally loaded
      'recharts',
      '@11labs/react',
      'openai'
    ]
  },
  // Performance optimizations
  esbuild: {
    // Remove console logs and debugger statements in production
    drop: mode === 'production' ? ['console', 'debugger'] : [],
  },
  // Enable experimental features for better performance
  experimental: {
    renderBuiltUrl: (filename: string) => {
      // Optimize resource URLs for better caching
      return filename;
    }
  },
}));
