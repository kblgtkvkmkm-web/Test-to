import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const isProd = mode === "production";

  return {
    base: "/",

    plugins: [
      react({
        devTarget: "esnext",
        tsDecorators: true,
        loose: true,
      }),
      VitePWA({
        registerType: "autoUpdate",
        devOptions: {
          enabled: true,
          type: "module",
        },
        includeAssets: [
          "favicon.ico",
          "favicons/apple-touch-icon.png",
          "favicons/favicon-96x96.png",
          "favicons/favicon.svg",
          "favicons/web-app-manifest-192x192.png",
          "favicons/web-app-manifest-512x512.png",
          "favicons/icon-512x512-maskable.png",
          "images/logo/MacOS_Tahoe_Logo.png",
        ],
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,woff,woff2}"],
          maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
          navigateFallback: "index.html",
          cleanupOutdatedCaches: true,
        },
        manifest: {
          id: "/",
          name: "macOS Tahoe Desktop",
          short_name: "macOS Tahoe",
          description: "Immersive macOS Tahoe desktop operating system experience in your browser",
          start_url: "/",
          scope: "/",
          display: "standalone",
          orientation: "any",
          background_color: "#0b0f1a",
          theme_color: "#0d0718",
          categories: ["productivity", "utilities"],
          icons: [
            {
              src: "/favicons/web-app-manifest-192x192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "/favicons/web-app-manifest-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "/favicons/icon-512x512-maskable.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
      }),
    ],

    css: {
      preprocessorOptions: {
        scss: {
          api: "modern-compiler",
        },
      },
    },

    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            icons: ['react-icons'],
            finder: ['./src/features/finder/FinderContent'],
            safari: ['./src/features/safari/SafariContent'],
            notes: ['./src/features/notes/NotesContent'],
            terminal: ['./src/features/terminal/Terminal'],
            music: ['./src/features/music/MusicContent'],
            settings: ['./src/features/settings/SettingsContent'],
          },
          chunkFileNames: 'assets/[name]-[hash].js',
          entryFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]',
        },
        treeshake: true,
      },
      sourcemap: false,
      minify: 'esbuild',
      chunkSizeWarningLimit: 1000,
      target: 'esnext',
      cssMinify: true,
      assetsInlineLimit: 4096,
    },

    optimizeDeps: {
      include: ["react", "react-dom", "react-icons"],
      force: false,
    },

    server: {
      host: "0.0.0.0",
      port: 3000,
      strictPort: true,
      allowedHosts: true,
      open: false,
      hmr: { overlay: false },
      watch: { usePolling: false },
    },

    esbuild: {
      drop: isProd ? ["console", "debugger"] : [],
      minifyIdentifiers: isProd,
      minifySyntax: true,
      minifyWhitespace: isProd,
    },

    resolve: {
      alias: {
        "@": "/src",
        "@core": "/src/core",
        "@features": "/src/features",
        "@ui": "/src/ui",
        "@windows": "/src/windows",
        "@styles": "/src/styles",
        "@assets": "/src/assets",
        "@utils": "/src/utils",
        "@hooks": "/src/hooks",
        "@components": "/src/components",
      },
    },

    preview: {
      port: 4173,
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
      },
    },
  };
});
