import { useCallback, useEffect, useRef, useState } from 'react';

type StoredState<T> = { key: string; value: T; isLoaded: boolean };

/**
 * State kept in localStorage. The first render, on the server and in the
 * browser, returns `initialValue`; the stored value follows after mount, so
 * hydration matches the server HTML.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  const initialRef = useRef(initialValue);
  initialRef.current = initialValue;
  const [state, setState] = useState<StoredState<T>>(() => ({
    key,
    value: initialValue,
    isLoaded: false,
  }));

  useEffect(() => {
    let value = initialRef.current;
    try {
      const item = window.localStorage.getItem(key);
      if (item) value = JSON.parse(item) as T;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
    }
    setState({ key, value, isLoaded: true });
  }, [key]);

  useEffect(() => {
    if (!state.isLoaded) return;
    try {
      window.localStorage.setItem(state.key, JSON.stringify(state.value));
    } catch (error) {
      console.error(`Error setting localStorage key "${state.key}":`, error);
    }
  }, [state]);

  const setValue = useCallback((next: T | ((val: T) => T)) => {
    setState((prev) => ({
      ...prev,
      value: next instanceof Function ? next(prev.value) : next,
    }));
  }, []);

  return [state.key === key ? state.value : initialValue, setValue];
}
