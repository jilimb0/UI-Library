import { afterEach, describe, expect, it, vi } from 'vitest';
import { printHelp, runCommand } from '../commands/index.js';
import { tokensCommand } from '../commands/tokens.js';

describe('@ui-construction-library/cli', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('prints CLI usage and all top-level commands', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    printHelp();
    const output = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');

    expect(output).toContain('Usage: npx ucl <command>');
    expect(output).toContain('init');
    expect(output).toContain('component');
    expect(output).toContain('docs');
    expect(output).toContain('theme');
    expect(output).toContain('tokens');
  });

  it('executes tokens prefix and default guide', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await tokensCommand(['prefix']);
    const prefixOutput = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(prefixOutput).toContain('--ucl-');

    logSpy.mockClear();
    await runCommand('tokens', []);
    const output = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(output).toContain('Design Token Architecture');
  });

  it('lists themes with theme --list and components with component', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await runCommand('theme', ['--list']);
    const themeOutput = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(themeOutput).toContain('dark');
    expect(themeOutput).toContain('light');

    logSpy.mockClear();
    await runCommand('component', []);
    const compOutput = logSpy.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(compOutput.length).toBeGreaterThan(20);
  });

  it('runs docs command without throwing', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await runCommand('docs', []);
    expect(logSpy).toHaveBeenCalled();
  });

  it('exits with code 1 on unknown command', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('process.exit(1)');
    }) as never);

    await expect(runCommand('nonexistent-cmd', [])).rejects.toThrow(
      'process.exit(1)'
    );
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(errSpy).toHaveBeenCalledWith('Unknown command: nonexistent-cmd');
  });
});
