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
 * @name formatAppDebugTimestamp
 * @description Formats a snapshot timestamp for the history list.
 * @param timestamp - Epoch milliseconds
 * @returns Localized time string including milliseconds
 */
export const formatAppDebugTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${date.toLocaleTimeString()} (${`${date.getMilliseconds()}`.padStart(3, '0')}ms)`;
};
