import {
  foundationalComponents,
  getComponentById,
} from '@ui-construction-library/registry';

interface JsonRpcRequest {
  jsonrpc?: unknown;
  id?: unknown;
  method?: unknown;
  params?: Record<string, unknown>;
}

function encodeResult(id: unknown, result: unknown): string {
  return JSON.stringify({ jsonrpc: '2.0', id, result });
}

function encodeError(id: unknown, code: number, message: string): string {
  return JSON.stringify({
    jsonrpc: '2.0',
    id: id ?? null,
    error: { code, message },
  });
}

export function createUclMcpHandler() {
  return async function handleLine(rawLine: string): Promise<string | null> {
    const trimmed = rawLine.trim();
    if (!trimmed) return null;

    let req: JsonRpcRequest;
    try {
      req = JSON.parse(trimmed) as JsonRpcRequest;
    } catch {
      return encodeError(null, -32700, 'Parse error');
    }

    if (typeof req.method !== 'string') {
      return encodeError(req.id, -32600, 'Invalid Request');
    }

    if (req.method === 'notifications/initialized' || req.id === undefined) {
      return null;
    }

    switch (req.method) {
      case 'initialize':
        return encodeResult(req.id, {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'ui-construction-library-mcp', version: '0.1.0' },
        });

      case 'tools/list':
        return encodeResult(req.id, {
          tools: [
            {
              name: 'ucl_list_components',
              description:
                'List available components from @ui-construction-library/registry, optionally filtered by category.',
              inputSchema: {
                type: 'object',
                properties: {
                  category: {
                    type: 'string',
                    description:
                      'Optional category filter (e.g. actions, forms)',
                  },
                },
              },
            },
            {
              name: 'ucl_get_component',
              description:
                'Get full props, states, recipes, and accessibility metadata for a UI-Library component.',
              inputSchema: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    description: 'Component id (e.g. button)',
                  },
                },
                required: ['id'],
              },
            },
            {
              name: 'ucl_token_prefix',
              description:
                'Return canonical CSS variable prefix and 3-tier token architecture summary.',
              inputSchema: { type: 'object', properties: {} },
            },
          ],
        });

      case 'tools/call': {
        const params = req.params ?? {};
        const name = typeof params.name === 'string' ? params.name : '';
        const args = (
          params.arguments && typeof params.arguments === 'object'
            ? params.arguments
            : {}
        ) as Record<string, unknown>;

        if (name === 'ucl_list_components') {
          const category =
            typeof args.category === 'string'
              ? args.category.trim().toLowerCase()
              : '';
          const items = foundationalComponents
            .filter((c) => !category || c.category.toLowerCase() === category)
            .map((c) => ({
              id: c.id,
              displayName: c.displayName,
              category: c.category,
              status: c.status,
              package: c.package,
            }));
          return encodeResult(req.id, {
            content: [
              {
                type: 'text',
                text: JSON.stringify({ count: items.length, items }),
              },
            ],
            isError: false,
          });
        }

        if (name === 'ucl_get_component') {
          const id = typeof args.id === 'string' ? args.id.trim() : '';
          const comp = id ? getComponentById(id) : undefined;
          if (!comp) {
            return encodeResult(req.id, {
              content: [{ type: 'text', text: `Component not found: ${id}` }],
              isError: true,
            });
          }
          return encodeResult(req.id, {
            content: [{ type: 'text', text: JSON.stringify(comp) }],
            isError: false,
          });
        }

        if (name === 'ucl_token_prefix') {
          return encodeResult(req.id, {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  prefix: '--ucl-',
                  tiers: ['primitive', 'semantic', 'component-state'],
                }),
              },
            ],
            isError: false,
          });
        }

        return encodeError(req.id, -32602, `Unknown tool: ${name}`);
      }

      default:
        return encodeError(req.id, -32601, `Method not found: ${req.method}`);
    }
  };
}
