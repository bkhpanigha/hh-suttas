# Architecture

## Technology choices

- **Astro** is the static site generator (SSG). It generates HTML files from content and templates at build time so the host can serve the finished pages directly.
- **TypeScript** is the default for application code. It makes shared interfaces explicit, improves editor autocomplete, and catches type errors during development.
- **Python** prepares the content catalogs used by the Astro build.

## Folder structure

- `src/pages/` defines routes. The `suttas/[slug].astro` route builds one page per sutta.
- `src/integrations/` contains build integrations registered in `astro.config.mjs`. Integrations allow custom actions to run at specific stages of Astro’s lifecycle (such as when build is completed).
- `src/layouts/` defines document layouts. `BaseLayout.astro` sets page metadata and assembles the shared shell.
- `src/components/layout/` contains shared shell components such as the header, sidebars, and app initializer.
- `src/components/ui/` contains reusable controls such as tabs and toggles.
- `src/components/features/` contains app-specific components and their component-specific event wiring.
- `src/lib/` contains standalone TypeScript shared across the app.
- `src/styles/` contains shared styles. Component-specific styles live in each component’s `<style>` block.
- `suttas/` contains source texts in `root/`, English translations in `translation_en/`, comments in `comment/`, and passage markup in `html/`.
- `python/scripts/` produces the sutta, video, and playlist catalogs in `python/generated/`.
- `public/` contains assets and downloads that Astro copies into `dist/` on build.
- `docs/` contains the architecture guide and coding conventions referenced by `AGENTS.md`.
