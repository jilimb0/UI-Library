# V1 Launch Posts — `@ui-construction-library/*`

Canonical launch kit for **UI-Library** (`@ui-construction-library/*`). All metrics and security/publishing claims below are verified against the repository state.

## Canonical Facts & Links

- **Component surface:** 78 component modules in `packages/core/api-snapshot.json` (atoms → molecules → organisms → templates, including `AgentControlRoom` and `ArchitectureFloorplan`), WCAG 2.1 AA / WAI-ARIA compliant
- **Packages:** 22 publishable `@ui-construction-library/*` packages (10 core/foundation, 7 platform/tooling including `@ui-construction-library/cli`, `@ui-construction-library/mcp`, `@ui-construction-library/themes`, `@ui-construction-library/tma`, and 5 framework/data integrations)
- **Stack:** TypeScript strict, Rollup (tree-shakeable ESM/CJS), Tailwind CSS v4, `--ucl-*` CSS custom properties, React 18/19, Node `>=22`
- **Quality & Security:** 300+ tests (335 test files), Stryker mutation testing, Playwright cross-browser E2E, Storybook 10 (110+ stories), bundle size budgets, CodeQL, npm OIDC Trusted Publisher (`--provenance`), CycloneDX SBOM
- **Links:**
  - GitHub: https://github.com/jilimb0/UI-Library
  - npm: https://www.npmjs.com/package/@ui-construction-library/core
  - Chromatic / Storybook: https://main--6692d4e8c3a6b656d6e58e60.chromatic.com

---

## Recommended Publishing Order

1. **GitHub Release** — canonical changelog
2. **Hacker News (`Show HN`)** — primary traffic & technical API/docs feedback
3. **Reddit (`r/reactjs`)** — community feedback
4. **X / Twitter** — short announcement boost
5. **LinkedIn** — professional network post
6. **Dev.to / Blog** — deep-dive retrospective

---

## 1. GitHub Release

Use `https://github.com/jilimb0/UI-Library/releases/new` and copy the `V1 release preparation` section from `docs/release/V1_EXCELLENCE_RELEASE_NOTES.md`, plus:

- **Install:** `pnpm add @ui-construction-library/core`
- **Storybook (Chromatic):** https://main--6692d4e8c3a6b656d6e58e60.chromatic.com
- **Supply chain:** Published via npm OIDC Trusted Publisher (`--provenance`) with CycloneDX SBOM generated in CI.

---

## 2. Hacker News (`Show HN`)

**Title:**
> Show HN: UI Construction Library – Accessible React 18/19 & headless UI system with MCP/API snapshot for AI agents

**Text:**
```text
Hi HN,

I've been building UI Construction Library (@ui-construction-library/*), an open-source, multi-package UI system for React 18/19 and framework-agnostic web/Telegram Mini App interfaces.

What makes it different from yet another component kit:
1. Layered architecture (22 packages): framework-agnostic tokens (--ucl-* CSS vars), styles, and state-machine behaviors underneath React headless primitives and styled core components (78 modules: atoms -> molecules -> organisms -> templates like AgentControlRoom and ArchitectureFloorplan).
2. AI-agent native contract: ships a stdio MCP server (@ui-construction-library/mcp & scripts/mcp-server.mjs) backed by api-snapshot.json so coding agents query exact props, states, and --ucl-* tokens instead of hallucinating APIs.
3. Quality & supply chain: 335 test files, 113 Storybook 10 stories, bundle budgets, Playwright E2E, Stryker mutation testing, CodeQL, npm OIDC provenance, and CycloneDX SBOM.

Quick start:
  pnpm add @ui-construction-library/core

Repo: https://github.com/jilimb0/UI-Library
npm: https://www.npmjs.com/package/@ui-construction-library/core
Storybook: https://main--6692d4e8c3a6b656d6e58e60.chromatic.com

Would love feedback on the package boundaries, the MCP/snapshot contract, and DX!
```

---

## 3. Reddit (`r/reactjs`)

**Title:**
> Built an open-source React 18/19 UI library (70+ WAI-ARIA components, Tailwind v4, OIDC provenance) + stdio MCP server for AI coding agents

**Body:**
```markdown
Hey r/reactjs!

I just released **UI Construction Library** (`@ui-construction-library/*`) — a modular, accessible design system built with TypeScript strict, Tailwind CSS v4, Rollup (tree-shakeable), and React 18/19 compatibility.

### Highlights
- **78 component modules** in `@ui-construction-library/core` (atoms → molecules → organisms → templates, including `DataTable`, `CommandPalette`, `TilingWorkspace`, `AgentControlRoom`, and `ArchitectureFloorplan`)
- **Framework-agnostic foundation**: `@ui-construction-library/tokens` (`--ucl-*` CSS vars), `styles`, `themes` (light/dark/neutral), and `behaviors` (headless state machines)
- **Built for AI coding agents**: includes `@ui-construction-library/mcp` and `api-snapshot.json` so Cursor/Claude/Antigravity agents look up real exports and `--ucl-*` tokens instead of guessing props
- **Integrations**: Next.js App Router, React Hook Form, TanStack Query, TanStack Router, i18next, plus `@ui-construction-library/tma` for Telegram Mini Apps
- **Verified quality**: 335 test files, 113 Storybook 10 stories, Playwright E2E, Stryker mutation testing, bundle size budgets, CodeQL, npm OIDC `--provenance`, and CycloneDX SBOM

```bash
pnpm add @ui-construction-library/core
```

- GitHub: https://github.com/jilimb0/UI-Library
- npm: https://www.npmjs.com/package/@ui-construction-library/core
- Storybook: https://main--6692d4e8c3a6b656d6e58e60.chromatic.com

Curious what you think about the headless `behaviors` + `primitives` split and the MCP contract!
```

---

## 4. X / Twitter

**Post:**
```text
Just shipped @ui-construction-library/core 🚀

• 70+ WAI-ARIA React 18/19 components (atoms → templates)
• 22 tree-shakeable packages + Tailwind CSS v4 + --ucl-* tokens
• Built-in stdio MCP server + api-snapshot.json so AI agents never guess props
• 300+ tests, 110+ Storybook stories, npm OIDC provenance & CycloneDX SBOM

pnpm add @ui-construction-library/core

GitHub: https://github.com/jilimb0/UI-Library
Storybook: https://main--6692d4e8c3a6b656d6e58e60.chromatic.com
```

---

## 5. LinkedIn

```text
Excited to share the open-source release of UI Construction Library (@ui-construction-library/*)!

When building modern React 18/19 apps (and AI-assisted workflows), teams usually hit two walls: components either lock you into one framework's styling, or AI coding assistants hallucinate outdated component props.

We designed UI Construction Library around both problems:
1. Layered, tree-shakeable architecture (22 packages): framework-agnostic --ucl-* design tokens, CSS themes, and headless behavior state machines underneath accessible React primitives, core components, and integrations (Next.js, TanStack Query/Router, React Hook Form, i18next, Telegram Mini Apps).
2. AI-Agent Ready Contract: an embedded stdio MCP server (@ui-construction-library/mcp) backed by api-snapshot.json so coding agents inspect exact component contracts and token prefixes before generating code.
3. Production-grade engineering: 335 test files, Stryker mutation testing, Playwright cross-browser E2E, 113 Storybook 10 stories, bundle budgets, CodeQL, npm OIDC Trusted Publisher provenance, and CycloneDX SBOM generation.

Try it out: pnpm add @ui-construction-library/core
GitHub: https://github.com/jilimb0/UI-Library
Storybook: https://main--6692d4e8c3a6b656d6e58e60.chromatic.com
```

---

## 6. Dev.to / Blog Outline

**Title:** *Building a Production-Grade React UI Library — Lessons from 6 Months of Open Source*

**Outline:**
1. **Why layered packages beat a monolith** (`tokens` → `styles` → `behaviors` → `primitives` → `core` → `integrations`).
2. **Enforcing WAI-ARIA, SSR safety (`typeof window !== 'undefined'`), and `--ucl-*` tokens via ADRs** (ADR-0001 through ADR-0005).
3. **Making a UI library AI-agent native** (`api-snapshot.json` + `@ui-construction-library/mcp` stdio JSON-RPC 2.0 server).
4. **Hardening the release pipeline**: Rollup tree-shaking, bundle budgets, Stryker mutation testing, Playwright E2E, npm OIDC Trusted Publisher (`--provenance`), and CycloneDX SBOMs.
5. **What's next & how to contribute** (links to GitHub, npm, and Chromatic).
