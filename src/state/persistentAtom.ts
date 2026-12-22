import { atomWithStorage } from "jotai/utils";

export const STORAGE_PREFIX = "apparent-wind-simulator:";

type Validator<T> = (value: unknown) => T | undefined;

/**
 * localStorage-backed atom that never throws: unavailable storage, corrupt JSON
 * or values of the wrong shape fall back to `initialValue`.
 */
export function persistentAtom<T>(
  key: string,
  initialValue: T,
  validate: Validator<T>
) {
  return atomWithStorage<T>(
    `${STORAGE_PREFIX}${key}`,
    initialValue,
    {
      getItem(storageKey, fallback) {
        try {
          const raw = window.localStorage.getItem(storageKey);
          if (raw === null) return fallback;
          return validate(JSON.parse(raw)) ?? fallback;
        } catch {
          return fallback;
        }
      },
      setItem(storageKey, value) {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(value));
        } catch {
          // Storage full or disabled: keep the in-memory value only
        }
      },
      removeItem(storageKey) {
        try {
          window.localStorage.removeItem(storageKey);
        } catch {
          // Storage disabled: nothing to remove
        }
      },
    },
    { getOnInit: true }
  );
}

export function validateBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}
