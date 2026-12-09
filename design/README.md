# `design/` — UI Construction Library Design System

## English / Русский — Slot Mapping Cheat Sheet

| File / Folder | Design Tool Slot / Назначение |
| :--- | :--- |
| `DESIGN.md` | **Design System Spec** — primary token & component specification. / Спецификация дизайн-системы (токены `--ucl-*`, темы, компоненты). |
| `INSTRUCTIONS.md` | **Additional Instructions** — copy-paste into the tool's prompt field. / Готовый промпт для поля «Дополнительные инструкции». |
| `assets/logos/` | **Brand Logos** — upload logo files from here when available. / Логотипы бренда. |
| `assets/fonts/` | **Local Fonts** — empty by design (no Storybook vendor fonts or external CDNs). / Локальные шрифты (пусто: системные стеки без CDN). |
| `assets/code/` | **Reference CSS** — real CSS tokens & showcase styles copied from the repo. / Реальные CSS-токены и стили из репозитория. |
| `figma/` | **Figma Exports** — `.fig` / exported frames and specs. / Экспорты и макеты Figma. |

## Inventory of `design/assets/`

- `assets/code/styles.css` (from `apps/demo-showcase/src/styles.css`)
- `assets/code/tokens.css` (from `packages/tokens/dist/tokens.css`)
- `assets/code/theme-light.css` (from `packages/themes/src/theme-light.css`)
- `assets/code/theme-dark.css` (from `packages/themes/src/theme-dark.css`)
- `assets/logos/.gitkeep`
- `assets/fonts/.gitkeep`
