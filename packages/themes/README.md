# @ui-construction-library/themes

Standalone CSS theme files for `@ui-construction-library/*` — light, dark, and neutral color schemes built on `--ucl-*` CSS custom properties.

## Installation

```bash
pnpm add @ui-construction-library/themes
```

## Usage

Import all themes or a single theme stylesheet in your app entry point:

```ts
// All themes
import '@ui-construction-library/themes';

// Or individual themes
import '@ui-construction-library/themes/light';
import '@ui-construction-library/themes/dark';
import '@ui-construction-library/themes/neutral';
```

## Subpath Exports

| Export | File |
|---|---|
| `@ui-construction-library/themes` | `dist/index.css` |
| `@ui-construction-library/themes/light` | `dist/theme-light.css` |
| `@ui-construction-library/themes/dark` | `dist/theme-dark.css` |
| `@ui-construction-library/themes/neutral` | `dist/theme-neutral.css` |

## Links

- [Storybook (Chromatic)](https://main--6692d4e8c3a6b656d6e58e60.chromatic.com)
- [GitHub Repository](https://github.com/jilimb0/UI-Library)

## For AI Agents

- **Package boundary:** `@ui-construction-library/themes` ships pure CSS theme stylesheets (`light`, `dark`, `neutral`) defining `--ucl-*` variables; pair with `@ui-construction-library/core` or `@ui-construction-library/styles`.
- **Mandatory invariants:** Reference `--ucl-*` CSS variables rather than hardcoded hex values; preserve WAI-ARIA contrast/attributes and `typeof window !== 'undefined'` SSR guards.
- **API discovery:** Query `@ui-construction-library/mcp` (tool `ucl_token_prefix`) or `scripts/mcp-server.mjs` + `packages/core/api-snapshot.json` instead of guessing token names or component props.
