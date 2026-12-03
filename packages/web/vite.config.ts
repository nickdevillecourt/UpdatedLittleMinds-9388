import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import path from "path";
import runableAnalyticsPlugin from "./vite/__plugins/runable-analytics-plugin";
import honoDevPlugin from "./vite/__plugins/hono-dev-plugin";
import assetOptimizerPlugin from "./vite/__plugins/asset-optimizer-plugin";
import ports from "../../__ports.cjs";
import { VitePWA } from "vite-plugin-pwa";

const root = path.resolve(__dirname, "../..");

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, "");
  Object.assign(process.env, env);

  return {
    // All env files live at the repo root — keep Vite's own env loading there too,
    // so packages/web/.env* files can never shadow the root .env.
    envDir: root,
    plugins: [
      honoDevPlugin(),
      react(),
      runableAnalyticsPlugin(),
      tailwind(),
      assetOptimizerPlugin(),
      VitePWA({
        registerType: "prompt",
        injectRegister: false,
        // Asset optimization changes icon bytes after manifest setup. Let the
        // final precache scan fingerprint icons once from the built files.
        includeManifestIcons: false,
        integration: { closeBundleOrder: "post" },
        manifest: {
          id: "/",
          name: "Little Minds Learning",
          short_name: "Little Minds",
          description: "Five stages of games, creative projects and investigations for ages 4–16.",
          lang: "en-GB",
          start_url: "/",
          scope: "/",
          display: "standalone",
          background_color: "#faf9f4",
          theme_color: "#365c44",
          categories: ["education", "kids"],
          icons: [
            { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          ],
        },
        workbox: {
          cacheId: "little-minds",
          globPatterns: ["**/*.{js,css,html,png,jpg,jpeg,svg,ico,ttf,json}"],
          globIgnores: ["**/*.map"],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: false,
          navigateFallback: "/index.html",
          navigateFallbackDenylist: [/^\/api(?:\/|$)/],
          // Static precache only: no AI, API, personal text or third-party runtime cache.
          runtimeCaching: [],
        },
        devOptions: { enabled: false },
      }),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src/web"),
      },
    },
    server: {
      port: ports.website,
      strictPort: true,
      allowedHosts: true,
      hmr: { overlay: false },
      cors: false,
    },
  };
});
