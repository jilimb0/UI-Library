# @ui-construction-library/mcp

Stdio Model Context Protocol (MCP) JSON-RPC 2.0 handler for the `@ui-construction-library/*` component registry and `--ucl-*` token architecture.

## Installation

```bash
pnpm add -D @ui-construction-library/mcp
```

## Usage

```ts
import { createUclMcpHandler } from '@ui-construction-library/mcp';

const handleLine = createUclMcpHandler();
const response = await handleLine(
  JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' })
);
```

### Available MCP Tools

| Tool | Description |
|---|---|
| `ucl_list_components` | List components from `@ui-construction-library/registry` (optional `category` filter) |
| `ucl_get_component` | Return props, states, recipes, and accessibility metadata for a component `id` |
| `ucl_token_prefix` | Return canonical `--ucl-` CSS variable prefix and 3-tier token architecture summary |

In the UI-Library monorepo, `scripts/mcp-server.mjs` also exposes the full snapshot-backed stdio MCP server backed by `packages/core/api-snapshot.json` (ADR-0001, ADR-0003, ADR-0005).

## Links

- [Storybook (Chromatic)](https://main--6692d4e8c3a6b656d6e58e60.chromatic.com)
- [GitHub Repository](https://github.com/jilimb0/UI-Library)

## For AI Agents

- **Package boundary:** Use `@ui-construction-library/mcp` (or repo `scripts/mcp-server.mjs` + `packages/core/api-snapshot.json`) as the source of truth for component props, states, recipes, and `--ucl-*` tokens.
- **Mandatory invariants:** Never guess component APIs; enforce `--ucl-*` CSS variables, WAI-ARIA compliance, and `typeof window !== 'undefined'` SSR guards in generated code.
- **Core hierarchy:** `@ui-construction-library/core` covers atoms → molecules → organisms → templates (including `AgentControlRoom` and `ArchitectureFloorplan`); `@ui-construction-library/primitives` provides headless overlays; `@ui-construction-library/behaviors` and `styles` are framework-agnostic.
