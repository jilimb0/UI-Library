# @ui-construction-library/cli

CLI tool for `@ui-construction-library/*` — initialize AI agent configs, inspect component references, list themes, and explore `--ucl-*` design tokens.

## Installation

```bash
pnpm add -D @ui-construction-library/cli
# or run directly
npx ucl --help
```

## Commands

```bash
ucl init              # Create AI agent config file for this project
ucl component [name]  # Show component reference (lists all if omitted)
ucl docs              # List documentation topics
ucl theme --list      # List available themes
ucl theme <name>      # Copy theme CSS to current directory
ucl tokens            # Show design token architecture and override guide
ucl tokens prefix     # Show canonical CSS variable prefix (--ucl-)
```

## Links

- [Storybook (Chromatic)](https://main--6692d4e8c3a6b656d6e58e60.chromatic.com)
- [GitHub Repository](https://github.com/jilimb0/UI-Library)

## For AI Agents

- **Package boundary:** Use `@ui-construction-library/cli` (`ucl`) for project scaffolding and local inspection; import UI components from `@ui-construction-library/core` and tokens/themes from `@ui-construction-library/tokens` or `@ui-construction-library/themes`.
- **Mandatory invariants:** Target `--ucl-*` CSS custom properties, preserve WAI-ARIA attributes, and keep browser globals behind `typeof window !== 'undefined'` SSR guards.
- **API discovery:** Query `@ui-construction-library/mcp` (or `scripts/mcp-server.mjs` + `packages/core/api-snapshot.json` in the repo) rather than guessing component props or exports.
