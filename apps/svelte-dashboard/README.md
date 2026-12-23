# Svelte dashboard demo

> **[FROZEN — 2026-2027 Maintenance Diet]:** This demo app is frozen and excluded from workspace installs/builds. The active maintained target for UI-Library is React 19 + the core design system (`packages/*`).

Framework-agnostic usage of UCL Universal Core packages in Svelte:
- `@ui-construction-library/tokens` via `generateCSSVariables()` injection
- `@ui-construction-library/styles` via `styles.css`
- `@ui-construction-library/behaviors` via headless attribute factories

## Run

```bash
pnpm --filter @ui-app/svelte-dashboard dev
```
