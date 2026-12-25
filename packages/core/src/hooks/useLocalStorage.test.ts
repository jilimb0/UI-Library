import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'localStorage',
      (() => {
        let store: Record<string, string> = {};
        return {
          getItem: (key: string) => store[key] ?? null,
          setItem: (key: string, value: string) => {
            store[key] = value;
          },
          removeItem: (key: string) => {
            delete store[key];
          },
          clear: () => {
            store = {};
          },
          get length() {
            return Object.keys(store).length;
          },
          key: (i: number) => Object.keys(store)[i] ?? null,
        };
      })()
    );
  });

  it('should initialize with default value', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));
    expect(result.current[0]).toBe('default');
  });

  it('should update state and localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

    act(() => {
      result.current[1]('updated');
    });

    expect(result.current[0]).toBe('updated');
    expect(localStorage.getItem('test-key')).toBe('"updated"');
  });

  it('should handle JSON serialization errors gracefully', () => {
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const setItemSpy = vi
      .spyOn(localStorage, 'setItem')
      .mockImplementation(() => {
        throw new Error('Serialization error');
      });

    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

    act(() => {
      result.current[1]('updated');
    });

    expect(consoleErrorSpy).toHaveBeenCalled();
    setItemSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it('renders on the server without touching browser globals', () => {
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const Probe = () =>
      createElement('p', null, useLocalStorage('test-key', 'initial')[0]);
    const browserWindow = window;
    vi.stubGlobal('window', undefined);
    const html = renderToString(createElement(Probe));
    vi.stubGlobal('window', browserWindow);

    expect(html).toBe('<p>initial</p>');
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it('renders the initial value first and the stored value after mount', () => {
    localStorage.setItem('test-key', '"stored"');
    const renders: string[] = [];
    const { result } = renderHook(() => {
      const state = useLocalStorage('test-key', 'initial');
      renders.push(state[0]);
      return state;
    });

    expect(renders[0]).toBe('initial');
    expect(result.current[0]).toBe('stored');
    expect(localStorage.getItem('test-key')).toBe('"stored"');
  });

  it('reads storage again when the key changes', () => {
    localStorage.setItem('a', '"value a"');
    localStorage.setItem('b', '"value b"');
    const { result, rerender } = renderHook(
      ({ name }) => useLocalStorage(name, 'initial'),
      { initialProps: { name: 'a' } }
    );
    expect(result.current[0]).toBe('value a');

    rerender({ name: 'b' });
    expect(result.current[0]).toBe('value b');
    expect(localStorage.getItem('a')).toBe('"value a"');
    expect(localStorage.getItem('b')).toBe('"value b"');
  });

  it('settles when the initial value is a new object on every render', () => {
    const { result } = renderHook(() =>
      useLocalStorage<{ n: number }>('obj', { n: 1 })
    );
    act(() => result.current[1]((prev) => ({ n: prev.n + 1 })));
    expect(result.current[0]).toEqual({ n: 2 });
    expect(localStorage.getItem('obj')).toBe('{"n":2}');
  });
});
