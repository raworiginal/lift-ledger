export default defineNuxtConfig({
  extends: ["./layers/auth"],
  modules: [
    "@nuxthub/core",
    "@nuxtjs/better-auth",
    "@nuxt/ui",
    "@nuxt/eslint",
    "@vite-pwa/nuxt",
  ],
  srcDir: "app/",
  dir: { shared: "layers/auth/shared" },
  components: [{ path: "~/components", pathPrefix: false }],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  app: {
    head: {
      title: "Lift Ledger",
      meta: [
        { name: "theme-color", content: "#f7f5ee" },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-title", content: "Lift Ledger" },
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/pwa-icon.svg" },
        { rel: "apple-touch-icon", href: "/pwa-192x192.png" },
      ],
    },
  },
  pwa: {
    registerType: "prompt",
    includeAssets: [
      "favicon.ico",
      "pwa-icon.svg",
      "pwa-192x192.png",
      "pwa-512x512.png",
    ],
    manifest: {
      name: "Lift Ledger",
      short_name: "Lift Ledger",
      description: "Track your strength training workouts and progress.",
      theme_color: "#f7f5ee",
      background_color: "#f7f5ee",
      display: "standalone",
      icons: [
        {
          src: "pwa-192x192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "pwa-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any maskable",
        },
      ],
    },
    generateSW: {
      // Do not turn API/auth responses into service-worker navigation fallbacks.
      navigateFallbackDenylist: [/^\/api(?:\/|$)/],
    },
  },
  hub: {
    db: {
      dialect: "postgresql",
      driver: "postgres-js",
      applyMigrationsDuringBuild: false,
      applyMigrationsDuringDev: false,
    },
  },
  runtimeConfig: {
    googleClientId: "",
    googleClientSecret: "",
    githubClientId: "",
    githubClientSecret: "",
    public: {
      authMode: "email-password",
    },
  },
  nitro: {
    serverAssets: [
      { baseName: "migrations", dir: "./server/db/migrations/postgresql" },
      { baseName: "seed", dir: "./data/seed" },
      { baseName: "muscle-images", dir: "./public/images/muscles" },
    ],
  },
  css: ["~~/app/assets/css/main.css"],
});
