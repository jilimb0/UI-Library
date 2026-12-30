# @ui-construction-library/styles

Universal CSS layer for the UI Construction Library.

This package ships:
- Base reset and typography
- Utility classes (layout, spacing, text, etc.)
- Component classes (for framework-agnostic markup)

## Install

```bash
pnpm add @ui-construction-library/styles
```

## Usage

```ts
import '@ui-construction-library/styles/styles.css';
```

## Links

- [Storybook (Chromatic)](https://main--6692d4e8c3a6b656d6e58e60.chromatic.com)
- [GitHub Repository](https://github.com/jilimb0/UI-Library)

## For AI Agents

- **Package boundary:** `@ui-construction-library/styles` provides framework-agnostic CSS classes backed by `--ucl-*` tokens; pair with `@ui-construction-library/tokens` and `@ui-construction-library/behaviors` for non-React apps, or use `@ui-construction-library/core` for React.
- **Mandatory invariants:** Use `--ucl-*` design tokens (no hardcoded hex values), preserve WAI-ARIA attributes, and keep browser globals behind `typeof window !== 'undefined'` SSR guards.
- **API discovery:** Query `@ui-construction-library/mcp` or `scripts/mcp-server.mjs` + `packages/core/api-snapshot.json` instead of guessing class or component APIs.
