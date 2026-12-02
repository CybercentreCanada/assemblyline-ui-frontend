import type {
  AppFeatureFlag,
  AppFeatureFlagDefinition,
  AppFeatureFlagStore
} from 'layout/feature-flags/feature-flags.models';
import {
  createFeatureFlagDefaultState,
  getFeatureFlagOverrides,
  isUserFeatureFlagAdmin,
  loadAppFeatureFlags,
  saveAppFeatureFlags,
  setFeatureFlag,
  toggleFeatureFlag
} from 'layout/feature-flags/feature-flags.utils';
import type { CustomUser } from 'models/api/user';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('isUserFeatureFlagAdmin', () => {
  it('allows an administrator', () => {
    expect(isUserFeatureFlagAdmin({ is_admin: true } as CustomUser)).toBe(true);
  });

  it('rejects a non-administrator', () => {
    expect(isUserFeatureFlagAdmin({ is_admin: false } as CustomUser)).toBe(false);
  });

  it.each([null, undefined, {}])('rejects a user without administrator information: %s', user => {
    expect(isUserFeatureFlagAdmin(user as CustomUser)).toBe(false);
  });
});

// Test flags are cast so the tests do not depend on the flags defined by the application
const FLAG_A = 'flag-a' as AppFeatureFlags;
const FLAG_B = 'flag-b' as AppFeatureFlags;

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('loadAppFeatureFlags', () => {
  it('loads enabled and disabled flags from the requested key', () => {
    const saved: AppFeatureFlagStore = {
      flags: [
        { flag: FLAG_A, enabled: true },
        { flag: FLAG_B, enabled: false }
      ]
    };
    localStorage.setItem('flags', JSON.stringify(saved));
    localStorage.setItem('other', JSON.stringify({ flags: [] }));

    const defaults: AppFeatureFlagStore = {
      flags: [
        { flag: FLAG_A, enabled: false },
        { flag: FLAG_B, enabled: true }
      ]
    };

    expect(loadAppFeatureFlags('flags', defaults)).toEqual(saved);
  });

  it('returns the provided defaults when the key is missing', () => {
    const defaults: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: false }] };

    expect(loadAppFeatureFlags('missing', defaults)).toBe(defaults);
  });

  it('adds defaults when the stored flag list is empty', () => {
    localStorage.setItem('flags', JSON.stringify({ flags: [] }));
    const defaults: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: true }] };

    expect(loadAppFeatureFlags('flags', defaults)).toEqual(defaults);
  });

  it('adds new flags and removes obsolete flags while preserving saved values', () => {
    const saved = {
      flags: [
        { flag: FLAG_A, enabled: true },
        { flag: 'removed', enabled: true }
      ]
    };
    const defaults: AppFeatureFlagStore = {
      flags: [
        { flag: FLAG_B, enabled: false },
        { flag: FLAG_A, enabled: false }
      ]
    };
    localStorage.setItem('flags', JSON.stringify(saved));

    expect(loadAppFeatureFlags('flags', defaults)).toEqual({
      flags: [
        { flag: FLAG_B, enabled: false },
        { flag: FLAG_A, enabled: true }
      ]
    });
    expect(defaults.flags[1].enabled).toBe(false);
  });

  it('removes all stored flags when no flags are defined', () => {
    localStorage.setItem('flags', JSON.stringify({ flags: [{ flag: 'removed', enabled: true }] }));

    expect(loadAppFeatureFlags('flags', { flags: [] })).toEqual({ flags: [] });
  });

  it.each([
    '',
    '{invalid',
    'null',
    '[]',
    '{}',
    '{"flags":null}',
    '{"flags":[{"flag":"demo"}]}',
    '{"flags":[{"flag":123,"enabled":true}]}',
    '{"flags":[{"flag":"demo","enabled":"true"}]}'
  ])('returns defaults for malformed or invalid saved data: %s', raw => {
    const defaults: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: false }] };
    localStorage.setItem('flags', raw);

    expect(loadAppFeatureFlags('flags', defaults)).toBe(defaults);
  });

  it('returns defaults when localStorage cannot be read', () => {
    const defaults: AppFeatureFlagStore = { flags: [] };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError');
    });

    expect(loadAppFeatureFlags('flags', defaults)).toBe(defaults);
  });
});

describe('saveAppFeatureFlags', () => {
  it('round-trips the store through the requested key without changing other keys', () => {
    const state: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: true }] };
    localStorage.setItem('other', 'unchanged');

    saveAppFeatureFlags('flags', state);

    expect(loadAppFeatureFlags('flags', state)).toEqual(state);
    expect(localStorage.getItem('other')).toBe('unchanged');
  });

  it('overwrites previously stored flags with an empty store', () => {
    localStorage.setItem('flags', JSON.stringify({ flags: [{ flag: FLAG_A, enabled: true }] }));

    saveAppFeatureFlags('flags', { flags: [] });

    expect(localStorage.getItem('flags')).toBe('{"flags":[]}');
  });

  it('does not throw when storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });

    expect(() => saveAppFeatureFlags('flags', { flags: [] })).not.toThrow();
  });
});

describe('createFeatureFlagDefaultState', () => {
  it('starts each flag with the enabled value of its definition, or disabled when it has none', () => {
    const definitions = [
      { flag: 'first', descriptionKey: 'first', state: 'alpha' },
      { flag: 'second', descriptionKey: 'second', state: 'beta', enabled: true },
      { flag: 'third', descriptionKey: 'third', state: 'beta', enabled: false }
    ] as const satisfies readonly AppFeatureFlagDefinition[];

    expect(createFeatureFlagDefaultState(definitions)).toEqual({
      flags: [
        { flag: 'first', enabled: false },
        { flag: 'second', enabled: true },
        { flag: 'third', enabled: false }
      ]
    });
  });

  it('returns an empty store for no definitions', () => {
    expect(createFeatureFlagDefaultState([])).toEqual({ flags: [] });
  });
});

describe('setFeatureFlag', () => {
  it('updates an existing flag and keeps the other entries by reference', () => {
    const flags: AppFeatureFlag[] = [
      { flag: FLAG_A, enabled: false },
      { flag: FLAG_B, enabled: false }
    ];

    const result = setFeatureFlag(flags, FLAG_A, true);

    expect(result).toEqual([
      { flag: FLAG_A, enabled: true },
      { flag: FLAG_B, enabled: false }
    ]);
    expect(result[1]).toBe(flags[1]);
    expect(flags[0].enabled).toBe(false);
  });

  it('adds an unknown flag with the given state', () => {
    expect(setFeatureFlag([{ flag: FLAG_A, enabled: true }], FLAG_B, false)).toEqual([
      { flag: FLAG_A, enabled: true },
      { flag: FLAG_B, enabled: false }
    ]);
  });
});

describe('toggleFeatureFlag', () => {
  it.each([true, false])('toggles an existing flag from %s', enabled => {
    expect(toggleFeatureFlag([{ flag: FLAG_A, enabled }], FLAG_A)).toEqual([{ flag: FLAG_A, enabled: !enabled }]);
  });

  it('adds an unknown flag as enabled', () => {
    expect(toggleFeatureFlag([], FLAG_A)).toEqual([{ flag: FLAG_A, enabled: true }]);
  });
});

describe('getFeatureFlagOverrides', () => {
  it('keeps only the flags that differ from the default state', () => {
    const defaultState: AppFeatureFlagStore = {
      flags: [
        { flag: FLAG_A, enabled: true },
        { flag: FLAG_B, enabled: false }
      ]
    };
    const store: AppFeatureFlagStore = {
      flags: [
        { flag: FLAG_A, enabled: true },
        { flag: FLAG_B, enabled: true }
      ]
    };

    expect(getFeatureFlagOverrides(store, defaultState)).toEqual({ flags: [{ flag: FLAG_B, enabled: true }] });
  });

  it('keeps flags that the default state does not know', () => {
    const store: AppFeatureFlagStore = { flags: [{ flag: FLAG_B, enabled: false }] };

    expect(getFeatureFlagOverrides(store, { flags: [] })).toEqual(store);
  });
});
