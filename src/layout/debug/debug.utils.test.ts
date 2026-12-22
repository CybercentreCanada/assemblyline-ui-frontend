import { formatAppDebugTimestamp, serializeAppDebugState } from 'layout/debug/debug.utils';
import { describe, expect, it } from 'vitest';

//*****************************************************************************************
// serializeAppDebugState
//*****************************************************************************************
describe('serializeAppDebugState', () => {
  it('serializes set values as arrays', () => {
    expect(serializeAppDebugState({ keys: new Set(['tag__network', 'file__hash']) })).toBe(
      '{\n  "keys": [\n    "tag__network",\n    "file__hash"\n  ]\n}'
    );
  });

  it('serializes an empty set as an empty array', () => {
    expect(serializeAppDebugState({ keys: new Set() })).toBe('{\n  "keys": []\n}');
  });

  it('preserves non-set values alongside set values', () => {
    expect(serializeAppDebugState({ count: 1, keys: new Set(['tag__network']) })).toBe(
      '{\n  "count": 1,\n  "keys": [\n    "tag__network"\n  ]\n}'
    );
  });

  it('serializes repeated references without marking them as circular', () => {
    const shared = { enabled: true };

    expect(serializeAppDebugState({ first: shared, second: shared })).toBe(
      '{\n  "first": {\n    "enabled": true\n  },\n  "second": {\n    "enabled": true\n  }\n}'
    );
  });

  it('marks a self-referencing set as circular without losing other state', () => {
    const keys = new Set<unknown>();
    keys.add(keys);

    expect(serializeAppDebugState({ label: 'retained', keys })).toBe(
      '{\n  "label": "retained",\n  "keys": [\n    "[Circular]"\n  ]\n}'
    );
  });

  it('marks circular object references without losing other state', () => {
    const state: { label: string; self?: unknown } = { label: 'retained' };
    state.self = state;

    expect(serializeAppDebugState(state)).toBe('{\n  "label": "retained",\n  "self": "[Circular]"\n}');
  });
});

//*****************************************************************************************
// formatAppDebugTimestamp
//*****************************************************************************************
describe('formatAppDebugTimestamp', () => {
  it('includes zero-padded milliseconds', () => {
    expect(formatAppDebugTimestamp(5)).toMatch(/\(005ms\)$/);
  });

  it('includes three-digit milliseconds', () => {
    expect(formatAppDebugTimestamp(123)).toMatch(/\(123ms\)$/);
  });

  it('includes a localized time', () => {
    expect(formatAppDebugTimestamp(0)).toMatch(/^.+ \(000ms\)$/);
  });
});
