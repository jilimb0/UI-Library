# @ui-construction-library/tma

SSR-safe Telegram Mini Apps (TMA) bridge for `@ui-construction-library/*`: maps Telegram `themeParams` to `--ucl-*` CSS variables and provides `HapticFeedback` helpers.

## Installation

```bash
pnpm add @ui-construction-library/tma
```

## Usage

```ts
import {
  mapTelegramThemeToUclVars,
  applyTelegramTheme,
  triggerTelegramHaptic,
} from '@ui-construction-library/tma';

// Map Telegram themeParams to --ucl-* CSS custom properties
const vars = mapTelegramThemeToUclVars({
  bg_color: '#111827',
  text_color: '#f9fafb',
  button_color: '#3b82f6',
  button_text_color: '#ffffff',
});

// Apply directly to documentElement (SSR-safe no-op on server)
applyTelegramTheme();

// Trigger haptic feedback (SSR-safe no-op when Telegram WebApp is absent)
triggerTelegramHaptic({ type: 'impact', style: 'medium' });
triggerTelegramHaptic({ type: 'notification', level: 'success' });
triggerTelegramHaptic({ type: 'selection' });
```

## Links

- [Storybook (Chromatic)](https://main--6692d4e8c3a6b656d6e58e60.chromatic.com)
- [GitHub Repository](https://github.com/jilimb0/UI-Library)

## For AI Agents

- **Package boundary:** `@ui-construction-library/tma` bridges `window.Telegram.WebApp` to `--ucl-*` CSS variables (`--ucl-background`, `--ucl-foreground`, `--ucl-muted-foreground`, `--ucl-color-primary`, `--ucl-color-primary-foreground`, `--ucl-surface`) and haptics. Use `@ui-construction-library/core` for UI components.
- **Mandatory invariants:** Always guard browser globals (`typeof window !== 'undefined'`); never hardcode colors when `--ucl-*` tokens apply; preserve WAI-ARIA compliance.
- **API discovery:** Query `@ui-construction-library/mcp` or `scripts/mcp-server.mjs` + `packages/core/api-snapshot.json` for verified component props and token prefixes.
