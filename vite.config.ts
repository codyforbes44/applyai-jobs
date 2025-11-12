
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
        manualChunks: (id) => {
          // Vendor chunks
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom')) return 'vendor';
            if (id.includes('react-router-dom')) return 'router';
            if (id.includes('@radix-ui')) return 'ui';
            if (id.includes('@supabase')) return 'supabase';
            if (id.includes('@tanstack/react-query')) return 'query';
            if (id.includes('lucide-react')) return 'icons';
            if (id.includes('recharts')) return 'charts';
            if (id.includes('react-hook-form') || id.includes('zod')) return 'forms';
            if (id.includes('openai')) return 'ai';
          }
          
          // Feature-based chunks
          if (id.includes('src/components/admin')) return 'admin';
          if (id.includes('src/components/seo')) return 'seo';
          if (id.includes('src/utils/performance')) return 'performance';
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
    sourcemap: mode === 'production',
    // Optimize chunk size warnings
    chunkSizeWarningLimit: 500,
    // Report compressed sizes for better bundle analysis
    reportCompressedSize: true,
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
      
      'openai'
    ]
  },
  // Performance optimizations
  esbuild: {
    // Remove console logs and debugger statements in production
    drop: mode === 'production' ? ['console', 'debugger'] : [],
    pure: mode === 'production' ? ['console.log', 'console.debug', 'console.info'] : [],
    // Optimize for modern browsers
    target: 'es2020',
    legalComments: 'none',
  },
  // Enable experimental features for better performance
  experimental: {
    renderBuiltUrl: (filename: string) => {
      // Optimize resource URLs for better caching
      return filename;
    }
  },
}));
