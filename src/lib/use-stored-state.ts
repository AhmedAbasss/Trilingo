import { useCallback, useMemo, useSyncExternalStore } from "react";

// Memory copy keeps the UI working when storage is blocked.
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function read(key: string) {
  const cached = memory.get(key);
  if (cached !== undefined) return cached;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** A per-browser preference. The server always renders `fallback`. */
export function useStoredState<T>(key: string, fallback: T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const value = useMemo<T>(() => {
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }, [raw, fallback]);

  const setValue = useCallback(
    (next: T) => {
      const text = JSON.stringify(next);
      memory.set(key, text);
      try {
        window.localStorage.setItem(key, text);
      } catch {}
      listeners.forEach((listener) => listener());
    },
    [key],
  );

  return [value, setValue] as const;
}
