import {
  formatAppDebugTimestamp,
  getDefaultAppDebugStoreHistory,
  getSnapshotValue,
  serializeAppDebugState
} from 'layout/debug';
import { describe, expect, it } from 'vitest';

//*****************************************************************************************
// getDefaultAppDebugStoreHistory
//*****************************************************************************************
describe('getDefaultAppDebugStoreHistory', () => {
  it('creates an empty snapshot list for each debug store', () => {
    expect(getDefaultAppDebugStoreHistory()).toEqual({
      Config: [],
      Interface: [],
      Preference: [],
      Router: [],
      Navigation: [],
      Location: []
    });
  });

  it('returns independent history arrays for each call', () => {
    const first = getDefaultAppDebugStoreHistory();
    const second = getDefaultAppDebugStoreHistory();

    expect(first.Config).not.toBe(second.Config);
  });
});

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

  it('serializes functions, bigint values, and symbols', () => {
    expect(serializeAppDebugState({ callback: () => undefined, count: 3n, marker: Symbol('marker') })).toBe(
      '{\n  "callback": "[Function]",\n  "count": "3",\n  "marker": "Symbol(marker)"\n}'
    );
  });

  it('serializes DOM nodes with a placeholder', () => {
    expect(serializeAppDebugState({ element: document.createElement('div') })).toBe('{\n  "element": "[DOM Node]"\n}');
  });

  it('uses the result of toJSON when serializing values', () => {
    const value = {
      toJSON: () => ({ keys: new Set(['tag__network']) })
    };

    expect(serializeAppDebugState(value)).toBe('{\n  "keys": [\n    "tag__network"\n  ]\n}');
  });

  it('returns a placeholder when a getter throws during serialization', () => {
    const value = Object.defineProperty({}, 'broken', {
      enumerable: true,
      get: () => {
        throw new Error('getter failed');
      }
    });

    expect(serializeAppDebugState(value)).toBe('[Unserializable]');
  });

  it('returns a placeholder when toJSON throws during serialization', () => {
    const value = {
      toJSON: () => {
        throw new Error('toJSON failed');
      }
    };

    expect(serializeAppDebugState(value)).toBe('[Unserializable]');
  });

  it('handles nullish and empty values', () => {
    expect(serializeAppDebugState(null)).toBe('null');
    expect(serializeAppDebugState(undefined)).toBe('null');
    expect(serializeAppDebugState({})).toBe('{}');
    expect(serializeAppDebugState([])).toBe('[]');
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
// getSnapshotValue
//*****************************************************************************************
describe('getSnapshotValue', () => {
  it('omits debug state from interface store snapshots', () => {
    expect(getSnapshotValue('Interface', { selected: 'tab', debug: { mode: 'store' } })).toBe(
      '{\n  "selected": "tab"\n}'
    );
  });

  it('preserves similarly named state for other stores', () => {
    expect(getSnapshotValue('Config', { debug: { enabled: true } })).toBe(
      '{\n  "debug": {\n    "enabled": true\n  }\n}'
    );
  });

  it('handles empty and nullish store states', () => {
    expect(getSnapshotValue('Interface', {})).toBe('{}');
    expect(getSnapshotValue('Interface', null)).toBe('null');
    expect(getSnapshotValue('Interface', undefined)).toBe('null');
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
