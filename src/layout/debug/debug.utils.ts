import type { AppDebugStoreHistory, AppDebugStoreName } from 'layout/debug/debug.models';
import { APP_DEBUG_STORE_NAMES, DEFAULT_APP_DEBUG_STORE_HISTORY } from 'layout/debug/debug.models';

/**
 * @name NOOP_UNSUBSCRIBE
 * @description Provides an unsubscribe callback when a store API is unavailable.
 * @returns Nothing
 */
export const NOOP_UNSUBSCRIBE = (): void => undefined;

/**
 * @name getDefaultAppDebugStoreHistory
 * @description Builds an empty snapshot history containing a fresh list for every observed store.
 * @returns Snapshot history with an empty list per store
 */
export const getDefaultAppDebugStoreHistory = (): AppDebugStoreHistory =>
  APP_DEBUG_STORE_NAMES.reduce(
    (history, name) => ({ ...history, [name]: [...DEFAULT_APP_DEBUG_STORE_HISTORY[name]] }),
    {} as AppDebugStoreHistory
  );

/**
 * @name serializeAppDebugState
 * @description Serializes a zustand store state to indented JSON, tolerating circular references,
 *              functions and DOM nodes that would otherwise throw.
 * @param state - Store state to serialize
 * @returns Indented JSON string, or a placeholder when serialization fails
 */
export const serializeAppDebugState = (state: unknown): string => {
  try {
    const normalize = (value: unknown, ancestors: WeakSet<object>): unknown => {
      if (typeof value === 'function') return '[Function]';
      if (typeof value === 'bigint') return value.toString();
      if (typeof value === 'symbol') return value.toString();
      if (typeof Node !== 'undefined' && value instanceof Node) return '[DOM Node]';
      if (!value || typeof value !== 'object') return value;
      if (ancestors.has(value)) return '[Circular]';

      ancestors.add(value);
      try {
        if (value instanceof Set) return [...value].map(item => normalize(item, ancestors));
        if (Array.isArray(value)) return value.map(item => normalize(item, ancestors));

        const toJSON = (value as { toJSON?: () => unknown }).toJSON;
        if (typeof toJSON === 'function') {
          const serializedValue = toJSON.call(value);
          if (serializedValue !== value) return normalize(serializedValue, ancestors);
        }

        const normalized: Record<string, unknown> = {};
        Object.entries(value).forEach(([key, nestedValue]) => {
          const normalizedValue = normalize(nestedValue, ancestors);
          if (normalizedValue !== undefined) normalized[key] = normalizedValue;
        });
        return normalized;
      } finally {
        ancestors.delete(value);
      }
    };

    return JSON.stringify(normalize(state, new WeakSet<object>()), null, 2) ?? 'null';
  } catch {
    return '[Unserializable]';
  }
};

/**
 * @name getSnapshotValue
 * @description Serializes a store state, excluding the debug panel's own state from interface snapshots.
 * @param name - Name of the store being serialized
 * @param state - Store state to serialize
 * @returns Serialized store state
 */
export const getSnapshotValue = (name: AppDebugStoreName, state: unknown): string => {
  let snapshotState = state;
  if (name === 'Interface' && state && typeof state === 'object') {
    const interfaceState = { ...(state as Record<string, unknown>) };
    delete interfaceState.debug;
    snapshotState = interfaceState;
  }

  return serializeAppDebugState(snapshotState);
};

/**
 * @name formatAppDebugTimestamp
 * @description Formats a snapshot timestamp for the history list.
 * @param timestamp - Epoch milliseconds
 * @returns Localized time string including milliseconds
 */
export const formatAppDebugTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${date.toLocaleTimeString()} (${`${date.getMilliseconds()}`.padStart(3, '0')}ms)`;
};
