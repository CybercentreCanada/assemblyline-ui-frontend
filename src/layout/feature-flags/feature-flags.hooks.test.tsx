import { act, cleanup, renderHook } from '@testing-library/react';
import {
  useIsAppFeatureFlagEnabled,
  useToggleAppFeatureFlag,
  useUpdateAppFeatureFlag
} from 'layout/feature-flags/feature-flags.hooks';
import type { AppFeatureFlagStore } from 'layout/feature-flags/feature-flags.models';
import { AppFeatureFlagsStoreProvider, useAppFeatureFlagsStore } from 'layout/feature-flags/feature-flags.providers';
import type { PropsWithChildren } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Test flags are cast so the tests do not depend on the flags defined by the application
const FLAG_A = 'flag-a' as AppFeatureFlags;
const FLAG_B = 'flag-b' as AppFeatureFlags;

vi.mock('core/config/useALContext', () => ({ default: vi.fn() }));

afterEach(cleanup);

const renderFlags = (defaults: AppFeatureFlagStore, flag: AppFeatureFlags = FLAG_A) => {
  const wrapper = ({ children }: PropsWithChildren) => (
    <AppFeatureFlagsStoreProvider data={defaults}>{children}</AppFeatureFlagsStoreProvider>
  );

  return renderHook(
    () => ({
      enabled: useIsAppFeatureFlagEnabled(flag),
      update: useUpdateAppFeatureFlag(),
      toggle: useToggleAppFeatureFlag(),
      state: useAppFeatureFlagsStore(store => store)
    }),
    { wrapper }
  );
};

describe('useIsAppFeatureFlagEnabled', () => {
  it.each([true, false])('returns the enabled state %s for a known flag', enabled => {
    const { result } = renderFlags({ flags: [{ flag: FLAG_A, enabled }] });

    expect(result.current.enabled).toBe(enabled);
  });

  it('returns false for an unknown flag in a populated store', () => {
    const { result } = renderFlags({ flags: [{ flag: FLAG_B, enabled: true }] });

    expect(result.current.enabled).toBe(false);
  });

  it('returns false for an empty store', () => {
    const { result } = renderFlags({ flags: [] });

    expect(result.current.enabled).toBe(false);
  });
});

describe('useUpdateAppFeatureFlag', () => {
  it.each([0, 1])('updates the flag at index %s without changing other flags or defaults', index => {
    const defaults: AppFeatureFlagStore = {
      flags: [
        { flag: FLAG_A, enabled: false },
        { flag: FLAG_B, enabled: false }
      ]
    };
    const flag = defaults.flags[index].flag;
    const { result } = renderFlags(defaults, flag);

    act(() => result.current.update(flag, true));

    expect(result.current.enabled).toBe(true);
    expect(result.current.state.flags[index]).not.toBe(defaults.flags[index]);
    expect(result.current.state.flags[1 - index]).toBe(defaults.flags[1 - index]);
    expect(defaults.flags.every(entry => !entry.enabled)).toBe(true);
  });

  it.each([true, false])('adds an unknown flag with enabled state %s', enabled => {
    const { result } = renderFlags({ flags: [] });

    act(() => result.current.update(FLAG_A, enabled));

    expect(result.current.state.flags).toEqual([{ flag: FLAG_A, enabled }]);
  });

  it('disables an enabled flag without adding duplicate entries', () => {
    const { result } = renderFlags({ flags: [{ flag: FLAG_A, enabled: true }] });

    act(() => result.current.update(FLAG_A, false));

    expect(result.current.state.flags).toEqual([{ flag: FLAG_A, enabled: false }]);
    expect(result.current.enabled).toBe(false);
  });

  it('starts with the original defaults after unmounting and remounting', () => {
    const defaults: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: false }] };
    const first = renderFlags(defaults);

    act(() => first.result.current.update(FLAG_A, true));
    expect(first.result.current.enabled).toBe(true);
    first.unmount();

    const second = renderFlags(defaults);

    expect(second.result.current.enabled).toBe(false);
  });
});

describe('useToggleAppFeatureFlag', () => {
  it.each([true, false])('toggles state %s without changing defaults', enabled => {
    const defaults: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled }] };
    const { result } = renderFlags(defaults);

    act(() => result.current.toggle(FLAG_A));

    expect(result.current.enabled).toBe(!enabled);
    expect(defaults.flags[0].enabled).toBe(enabled);
  });

  it('adds an enabled flag without changing existing entries', () => {
    const { result } = renderFlags({ flags: [{ flag: FLAG_B, enabled: false }] });

    act(() => result.current.toggle(FLAG_A));

    expect(result.current.state.flags).toEqual([
      { flag: FLAG_B, enabled: false },
      { flag: FLAG_A, enabled: true }
    ]);
  });

  it('adds an enabled flag to an empty store', () => {
    const { result } = renderFlags({ flags: [] });

    act(() => result.current.toggle(FLAG_A));

    expect(result.current.enabled).toBe(true);
    expect(result.current.state.flags).toEqual([{ flag: FLAG_A, enabled: true }]);
  });

  it('preserves unrelated flags when toggling an existing flag', () => {
    const { result } = renderFlags({
      flags: [
        { flag: FLAG_A, enabled: false },
        { flag: FLAG_B, enabled: true }
      ]
    });

    act(() => result.current.toggle(FLAG_A));

    expect(result.current.state.flags).toEqual([
      { flag: FLAG_A, enabled: true },
      { flag: FLAG_B, enabled: true }
    ]);
  });
});

describe('feature flag hook isolation', () => {
  it('keeps separate provider instances independent', () => {
    const defaults: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: false }] };
    const first = renderFlags(defaults);
    const second = renderFlags(defaults);

    act(() => first.result.current.update(FLAG_A, true));

    expect(first.result.current.enabled).toBe(true);
    expect(second.result.current.enabled).toBe(false);
  });

  it('keeps update and toggle callback references stable after updates', () => {
    const { result } = renderFlags({ flags: [] });
    const { update, toggle } = result.current;

    act(() => update(FLAG_A, true));

    expect(result.current.update).toBe(update);
    expect(result.current.toggle).toBe(toggle);
  });
});
