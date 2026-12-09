---
version: "alpha"
name: "UI Construction Library"
description: "Universal Design Core (@ui-construction-library/tokens, styles, behaviors, core) — WAI-ARIA compliant, SSR-safe component library for Telegram Mini Apps, mobile web, and enterprise dashboards."
colors:
  primary: "#7C3AED"
  primary-dark: "#A78BFA"
  primary-foreground: "#FFFFFF"
  brand: "#6C7BFF"
  secondary: "#71717A"
  background: "#FFFFFF"
  background-dark: "#09090B"
  surface: "#FFFFFF"
  surface-dark: "#09090B"
  muted: "#F4F4F5"
  muted-dark: "#18181B"
  muted-foreground: "#71717A"
  border: "#E4E4E7"
  border-dark: "#27272A"
  success: "#10B981"
  warning: "#F59E0B"
  error: "#EF4444"
  info: "#3B82F6"
typography:
  sans: "'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
  serif: "'Source Serif 4', ui-serif, Georgia, Cambria, 'Times New Roman', serif"
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace"
  base-size: "clamp(1rem, 0.96rem + 0.22vw, 1.125rem)"
  scale: "fluid (clamp)"
rounded:
  sm: "2px"
  md: "4px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  unit: "0.25rem (4px)"
  scale: "0, 2px, 4px, 6px, 8px, 12px, 16px, 24px, 32px, 48px"
components:
  - "Button"
  - "Input"
  - "Modal / Dialog"
  - "DataTable"
  - "CommandPalette"
  - "TilingWorkspace"
  - "SynchronizedChartGrid"
  - "ArchitectureFloorplan"
  - "AgentControlRoom"
---

# UI Construction Library Design System

## Overview

UI Construction Library (`@ui-construction-library/core`) is a universal, framework-agnostic design core (`tokens`, `styles`, `behaviors`) paired with a React reference implementation of 80+ WAI-ARIA-compliant, SSR-safe components. Every visual value is governed by `--ucl-*` CSS custom properties from `packages/tokens` and themed via `packages/themes` (`light`, `dark`, `neutral`).

## Colors

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--ucl-color-primary` | `#7C3AED` | `#A78BFA` | Primary CTAs, active rings, brand mark |
| `--ucl-color-primary-foreground` | `#FFFFFF` | `#09090B` | Text/icons on primary fill |
| `--ucl-color-brand-500` | `#6C7BFF` | `#6C7BFF` | Brand indigo accent |
| `--ucl-color-background` | `#FFFFFF` | `#09090B` | Page canvas |
| `--ucl-color-card` | `#FFFFFF` | `#09090B` | Card and panel surfaces |
| `--ucl-color-muted` | `#F4F4F5` | `#18181B` | Subtle fills, table stripes, hover states |
| `--ucl-color-muted-foreground` | `#71717A` | `#A1A1AA` | Secondary descriptions, meta labels |
| `--ucl-color-border` | `#E4E4E7` | `#27272A` | Hairline borders and dividers |
| `--ucl-color-ring` | `#7C3AED` | `#A78BFA` | Keyboard focus ring |
| `--ucl-color-success` | `#10B981` | `#10B981` | Validations, passing checks |
| `--ucl-color-warning` | `#F59E0B` | `#F59E0B` | Warnings, degraded state |
| `--ucl-color-error` | `#EF4444` | `#EF4444` | Destructive actions, errors |
| `--ucl-color-info` | `#3B82F6` | `#3B82F6` | Informational banners |

## Typography

- **Sans (`--ucl-font-sans`):** `'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- **Serif (`--ucl-font-serif`):** `'Source Serif 4', ui-serif, Georgia, Cambria, 'Times New Roman', serif`
- **Mono (`--ucl-font-mono`):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace`
- **Fluid Scale (`--ucl-text-*`):** `xs` (`0.75rem–0.875rem`), `sm` (`0.875rem–1rem`), `base` (`1rem–1.125rem`), `lg` (`1.125rem–1.375rem`), `xl` (`1.25rem–1.75rem`), `2xl` (`1.5rem–2.375rem`), up to `6xl` (`3.75rem–6rem`).

## Layout

- **Demo Showcase Shell:** `width: min(1200px, calc(100% - 32px))` centered with `32px` top and `80px` bottom padding, sticky top navigation (`padding: 12px 24px`, `z-index: 20`).
- **Spacing Scale:** `4px` (`0.25rem`) base unit (`--ucl-spacing-0` through `--ucl-spacing-12+`).
- **Terminal / Multi-Pane:** `TilingWorkspace` supports 6-panel keyboard-navigable layouts (`Alt+1..6`) with `WidgetLinkBus` color-group indicators.

## Elevation & Depth

- **Shadows (`--ucl-shadow-*`):**
  - `sm`: `0 1px 2px 0 rgba(0, 0, 0, 0.05)`
  - `md`: `0 1px 3px 0 rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.08)`
  - `lg`: `0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.08)`
  - `xl`: `0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.08)`
- **Surface Separation:** Crisp `1px solid var(--ucl-border)` borders paired with subtle `sm`/`md` elevation.

## Shapes

- `--ucl-radius-none`: `0px`
- `--ucl-radius-sm`: `2px` (default demo showcase `.brand-mark` / `.nav-link` radius)
- `--ucl-radius-md`: `4px`
- `--ucl-radius-lg`: `8px`
- `--ucl-radius-xl`: `12px`
- `--ucl-radius-2xl`: `16px`
- `--ucl-radius-full`: `9999px`

## Components

- **Primitives & Core:** `Button`, `Input`, `Modal`, `Popover`, `DataTable` — all with full WAI-ARIA roles and keyboard navigation.
- **Terminal & Workspace:** `CommandPalette` (`[Subject] [Mnemonic] <GO>` grammar), `TilingWorkspace`, `SynchronizedChartGrid` (pure-SVG `BigInt`-projected).
- **Templates:** `ArchitectureFloorplan` (multi-zoom topology map on `--ucl-*` tokens) and `AgentControlRoom` (multi-agent pipeline visualization).

## Do's and Don'ts

- **Do** source all colors, spacing, radii, and typography exclusively from `packages/tokens` (`--ucl-*` variables).
- **Do** maintain `*-foreground` token parity across `light`, `dark`, and `neutral` themes.
- **Do** guard all browser globals (`window`, `document`, `ResizeObserver`) with `typeof window !== 'undefined'`.
- **Don't** hardcode hex colors or pixel spacing values in component styles.
- **Don't** load external CDN fonts or vendor storybook fonts; rely on local/system font stacks.
