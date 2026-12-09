# UI Construction Library — Design Tool Instructions

Copy and paste the prompt below into **Additional instructions** in your AI design tool:

> Design for **UI Construction Library** (`@ui-construction-library/core`), a WAI-ARIA-compliant, SSR-safe design system and component library.
>
> - **Theme Mode:** Support both **Light** (`#FFFFFF` canvas, `#09090B` ink, `#7C3AED` violet primary, `#E4E4E7` border) and **Dark** (`#09090B` canvas, `#FAFAFA` ink, `#A78BFA` violet primary, `#27272A` border) using `--ucl-*` CSS variables from the attached CSS files.
> - **Target Platform:** Responsive web (`1200px` showcase shell + `360px` Telegram Mini App mobile views).
> - **Key Screens / Components:**
>   1. **Demo Showcase & Component Gallery:** Sticky top nav, `ThemeProvider` switcher (`light` / `dark` / `neutral`), interactive `Button`, `Input`, `Modal`, and `DataTable`.
>   2. **TilingWorkspace & CommandPalette:** 6-panel terminal workspace with `WidgetLinkBus` color-coded link badges and `[Subject] [Mnemonic] <GO>` command bar.
>   3. **ArchitectureFloorplan / AgentControlRoom:** Multi-zoom topology cards and multi-agent status timelines.
> - **Reference Code:** Use the attached `design/assets/code/styles.css`, `tokens.css`, `theme-light.css`, and `theme-dark.css` as the single source of truth for tokens.
> - **Typography & Privacy:** Use **zero external CDN fonts** (`Inter`, `Source Serif 4`, `JetBrains Mono` with `system-ui` / `ui-monospace` fallbacks).
> - **Accessibility:** Enforce **WCAG 2.1 AA** contrast, `2px` `--ucl-ring` focus indicators, and full keyboard navigation.
