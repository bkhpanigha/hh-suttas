import { defineConfig } from "astro/config";
import offlineManifest from "./src/integrations/offline-manifest";

export default defineConfig({
  integrations: [offlineManifest()],
  site: "https://suttas.hillsidehermitage.org",
  trailingSlash: "never",
  build: { format: "file" },
  vite: {
    plugins: [
      {
        name: "glossary-page-route",
        configureServer(server) {
          // Keep Vite from resolving /glossary to the root glossary.json file for dev.
          // Note: This can be removed once glossary.json is moved out of root into its own folder.
          server.middlewares.use((request, _response, next) => {
            request.url = request.url?.replace(/^\/glossary(?=\?|$)/, "/glossary.html");
            next();
          });
        },
      },
    ],
  },
  experimental: {
    contentIntellisense: true,
  },
});
