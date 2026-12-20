import { describe, expect, it } from 'vitest';
import { createUclMcpHandler } from '../index.js';

describe('@ui-construction-library/mcp', () => {
  it('handles initialize, tools/list, and registry tool calls', async () => {
    const handleLine = createUclMcpHandler();

    const init = JSON.parse(
      (await handleLine(
        JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' })
      )) ?? '{}'
    );
    expect(init.result.serverInfo.name).toBe('ui-construction-library-mcp');

    expect(
      await handleLine(
        JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })
      )
    ).toBeNull();

    const listTools = JSON.parse(
      (await handleLine(
        JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' })
      )) ?? '{}'
    );
    expect(listTools.result.tools).toHaveLength(3);

    const comps = JSON.parse(
      (await handleLine(
        JSON.stringify({
          jsonrpc: '2.0',
          id: 3,
          method: 'tools/call',
          params: { name: 'ucl_list_components', arguments: {} },
        })
      )) ?? '{}'
    );
    const parsedComps = JSON.parse(comps.result.content[0].text);
    expect(parsedComps.count).toBeGreaterThan(0);

    const missing = JSON.parse(
      (await handleLine(
        JSON.stringify({
          jsonrpc: '2.0',
          id: 4,
          method: 'tools/call',
          params: {
            name: 'ucl_get_component',
            arguments: { id: 'nonexistent-xyz' },
          },
        })
      )) ?? '{}'
    );
    expect(missing.result.isError).toBe(true);

    const unknown = JSON.parse(
      (await handleLine(
        JSON.stringify({ jsonrpc: '2.0', id: 5, method: 'nope' })
      )) ?? '{}'
    );
    expect(unknown.error.code).toBe(-32601);
  });
});
