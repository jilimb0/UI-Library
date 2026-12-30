# @ui-construction-library/integration-i18n

Internationalisation adapter for the UI Construction Library. Provides locale-aware wrappers and translation context for consuming core components in multilingual applications.

## When to use

Use this package when your application supports multiple languages and you want the UI Construction Library's built-in labels, descriptions, and ARIA attributes to switch based on the current locale.

## Installation

```bash
pnpm add @ui-construction-library/integration-i18n
```

## Minimal example

```tsx
import { TranslationProvider, useTranslation } from '@ui-construction-library/integration-i18n';

const resources = {
  en: { ui: { close: 'Close', search: 'Search' } },
  fr: { ui: { close: 'Fermer', search: 'Rechercher' } },
};

function App() {
  return (
    <TranslationProvider language="fr" resources={resources}>
      <MyComponent />
    </TranslationProvider>
  );
}

function MyComponent() {
  const { t } = useTranslation();
  return <button aria-label={t('ui.close')}>X</button>;
}
```

## Compatibility

- React 18 and 19
- Works alongside `@ui-construction-library/core`
- TypeScript 5.x and 6.x

## Public API

```ts
import { TranslationProvider, useTranslation } from '@ui-construction-library/integration-i18n';
```

## Troubleshooting

**Translations not resolving** — confirm the `resources` object contains a namespace matching the second argument to `useTranslation()`. The default namespace is `translation`.

## Links

- [Storybook (Chromatic)](https://main--6692d4e8c3a6b656d6e58e60.chromatic.com)
- [GitHub Repository](https://github.com/jilimb0/UI-Library)

## For AI Agents

- **Package boundary:** `@ui-construction-library/integration-i18n` provides locale/translation context for `@ui-construction-library/core`.
- **Mandatory invariants:** Preserve translated WAI-ARIA labels, use `--ucl-*` design tokens, and keep browser globals behind `typeof window !== 'undefined'` SSR guards.
- **API discovery:** Query `@ui-construction-library/mcp` or `scripts/mcp-server.mjs` + `packages/core/api-snapshot.json` instead of guessing component APIs.
