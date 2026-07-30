# AGENTS.md

## Cursor Cloud specific instructions

This repo is a **Shopify Online Store 2.0 theme** ("Crest") — Liquid templates + vanilla JS/CSS.
There is no `package.json`, no lockfile, and no local web server. Dev tooling is the
**Shopify CLI** (installed by the startup update script via
`npm install -g --prefix "$HOME/.npm-global" @shopify/cli`; `~/.npm-global/bin` is added to
`PATH` in `~/.bashrc`). A per-command `--prefix` is used instead of a persistent npm `prefix`
setting because a global npm `prefix` in `~/.npmrc` conflicts with nvm.

### Services / commands

| Task | Command | Notes |
|------|---------|-------|
| Lint | `shopify theme check` | Runs offline, no store needed. Currently ~3 non-blocking `ValidScopedCSSClass` warnings, 0 errors. |
| Build / regenerate assets | `node scripts/unpack-crest-bundle.mjs` | Re-extracts `assets/crest-*`, `assets/crest-base.css`, `assets/crest-theme.js`, `snippets/crest-svg-renders.liquid` from `Crest Tri-Proof Product Page (standalone).html`. Only needed after editing the source bundle; assets are already committed. It rewrites those files in place — `git checkout` them if you only ran it to verify. |
| Run / live preview | `shopify theme dev --store <your-store>` | **Requires an authenticated Shopify store.** See caveat below. |

### Non-obvious caveats

- **`shopify theme dev` cannot run headless here.** It renders Liquid on Shopify's servers, so it
  needs a real (development) store plus login. In a fresh VM it triggers a device-code login
  (`accounts.shopify.com/activate-with-code`) that no store credentials exist to satisfy. For CI/headless
  auth, set `SHOPIFY_CLI_THEME_TOKEN` (a Theme Access app password) together with `--store`; otherwise a
  human must complete the interactive Shopify login.
- **Liquid sections cannot be rendered locally without a store.** To verify the theme's *shipped* CSS/JS
  (`assets/crest-base.css`, `assets/crest-theme.js`, `snippets/crest-svg-renders.liquid`) without a store,
  serve a small static HTML harness that reproduces the sections' DOM hooks and links those real assets.
  The JS self-builds the gallery from the SVG global, renders the comparison list (falls back to
  `FALLBACK_PRODUCTS` when `window.CREST_COMPARE_PRODUCTS` is absent), and wires the theme toggle
  (`[data-theme-toggle]` → `:root[data-theme="light"]`), accordions (`.acc-item`), and app tabs (`.app-tab`).
- The big root file `Crest Tri-Proof Product Page (standalone).html` (~3.3 MB) is the **design-tool source
  bundle** for the unpack script, not a faithful runtime of the shipped theme — its embedded React/Tweaks
  runtime behaves differently from `crest-theme.js`, and loading the whole file in a browser can crash the
  tab. Prefer the shipped assets for verifying behavior.
- The theme defaults to **dark mode** (no `data-theme` attribute on `<html>`); light mode is
  `:root[data-theme="light"]` set by the header toggle and persisted in `localStorage['crest-theme']`.
