import { act, cleanup, renderHook } from '@testing-library/react';
import useALContext from 'core/config/useALContext';
import type { AppFeatureFlagStore } from 'layout/feature-flags/feature-flags.models';
import {
  AppFeatureFlagsProvider,
  AppFeatureFlagsStoreProvider,
  useAppFeatureFlagsStoreApi
} from 'layout/feature-flags/feature-flags.providers';
import type { PropsWithChildren } from 'react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Test flags are cast so the tests do not depend on the flags defined by the application
const FLAG_A = 'flag-a' as AppFeatureFlags;
const FLAG_B = 'flag-b' as AppFeatureFlags;

vi.mock('core/config/useALContext', () => ({ default: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.mocked(useALContext).mockReset();
  localStorage.clear();
});

const setUser = (user: { is_admin: boolean } | null) => {
  vi.mocked(useALContext).mockReturnValue({ user } as ReturnType<typeof useALContext>);
};

describe('AppFeatureFlagsProvider', () => {
  it('loads persisted flags for administrators and exposes its children', () => {
    setUser({ is_admin: true });
    localStorage.setItem('flags', JSON.stringify({ flags: [{ flag: FLAG_A, enabled: true }] }));
    const defaults: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: false }] };
    const wrapper = ({ children }: PropsWithChildren) => (
      <AppFeatureFlagsStoreProvider data={defaults}>
        <AppFeatureFlagsProvider storageKey="flags" defaultState={defaults}>
          {children}
        </AppFeatureFlagsProvider>
      </AppFeatureFlagsStoreProvider>
    );

    const { result } = renderHook(() => useAppFeatureFlagsStoreApi(), { wrapper });

    expect(result.current.getState()).toEqual({ flags: [{ flag: FLAG_A, enabled: true }] });
    expect(defaults.flags[0].enabled).toBe(false);
  });

  it('loads the provided defaults when no saved flags exist', () => {
    setUser({ is_admin: true });
    const defaults: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: false }] };
    const wrapper = ({ children }: PropsWithChildren) => (
      <AppFeatureFlagsStoreProvider>
        <AppFeatureFlagsProvider storageKey="flags" defaultState={defaults}>
          {children}
        </AppFeatureFlagsProvider>
      </AppFeatureFlagsStoreProvider>
    );

    const { result } = renderHook(() => useAppFeatureFlagsStoreApi(), { wrapper });

    expect(result.current.getState()).toEqual(defaults);
  });

  it.each([{ is_admin: false }, null])('does not load or save persisted flags for unauthorized users: %s', user => {
    setUser(user);
    const defaults: AppFeatureFlagStore = { flags: [] };
    const saved = JSON.stringify({ flags: [{ flag: 'saved', enabled: true }] });
    localStorage.setItem('flags', saved);
    const wrapper = ({ children }: PropsWithChildren) => (
      <AppFeatureFlagsStoreProvider data={defaults}>
        <AppFeatureFlagsProvider storageKey="flags" defaultState={defaults}>
          {children}
        </AppFeatureFlagsProvider>
      </AppFeatureFlagsStoreProvider>
    );
    const { result } = renderHook(() => useAppFeatureFlagsStoreApi(), { wrapper });

    expect(result.current.getState()).toEqual(defaults);
    act(() => result.current.setState({ flags: [{ flag: FLAG_A, enabled: true }] }));

    expect(localStorage.getItem('flags')).toBe(saved);
  });

  it('saves administrator updates and stops saving after unmount', () => {
    setUser({ is_admin: true });
    const defaults: AppFeatureFlagStore = { flags: [] };
    const wrapper = ({ children }: PropsWithChildren) => (
      <AppFeatureFlagsStoreProvider>
        <AppFeatureFlagsProvider storageKey="flags" defaultState={defaults}>
          {children}
        </AppFeatureFlagsProvider>
      </AppFeatureFlagsStoreProvider>
    );
    const { result, unmount } = renderHook(() => useAppFeatureFlagsStoreApi(), { wrapper });
    const store = result.current;
    const enabled: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: true }] };

    act(() => store.setState(enabled));
    expect(localStorage.getItem('flags')).toBe(JSON.stringify(enabled));
    unmount();
    localStorage.removeItem('flags');
    act(() => store.setState(defaults));

    expect(localStorage.getItem('flags')).toBeNull();
  });

  it('saves only the flags that differ from the default state', () => {
    setUser({ is_admin: true });
    const defaults: AppFeatureFlagStore = {
      flags: [
        { flag: FLAG_A, enabled: false },
        { flag: FLAG_B, enabled: false }
      ]
    };
    const wrapper = ({ children }: PropsWithChildren) => (
      <AppFeatureFlagsStoreProvider data={defaults}>
        <AppFeatureFlagsProvider storageKey="flags" defaultState={defaults}>
          {children}
        </AppFeatureFlagsProvider>
      </AppFeatureFlagsStoreProvider>
    );
    const { result } = renderHook(() => useAppFeatureFlagsStoreApi(), { wrapper });

    act(() =>
      result.current.setState({
        flags: [
          { flag: FLAG_A, enabled: false },
          { flag: FLAG_B, enabled: true }
        ]
      })
    );

    expect(localStorage.getItem('flags')).toBe(JSON.stringify({ flags: [{ flag: FLAG_B, enabled: true }] }));
  });

  it('switches storage keys without keeping the previous subscription', () => {
    setUser({ is_admin: true });
    const defaults: AppFeatureFlagStore = { flags: [] };
    let storageKey = 'first';
    const wrapper = ({ children }: PropsWithChildren) => (
      <AppFeatureFlagsStoreProvider>
        <AppFeatureFlagsProvider storageKey={storageKey} defaultState={defaults}>
          {children}
        </AppFeatureFlagsProvider>
      </AppFeatureFlagsStoreProvider>
    );
    const { result, rerender } = renderHook(() => useAppFeatureFlagsStoreApi(), { wrapper });
    const first: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: true }] };

    act(() => result.current.setState(first));
    storageKey = 'second';
    rerender();
    const second: AppFeatureFlagStore = { flags: [{ flag: FLAG_B, enabled: true }] };
    act(() => result.current.setState(second));

    expect(localStorage.getItem('first')).toBe(JSON.stringify(first));
    expect(localStorage.getItem('second')).toBe(JSON.stringify(second));
  });

  it('stops saving when administrator privileges are revoked', () => {
    setUser({ is_admin: true });
    const defaults: AppFeatureFlagStore = { flags: [] };
    const wrapper = ({ children }: PropsWithChildren) => (
      <AppFeatureFlagsStoreProvider>
        <AppFeatureFlagsProvider storageKey="flags" defaultState={defaults}>
          {children}
        </AppFeatureFlagsProvider>
      </AppFeatureFlagsStoreProvider>
    );
    const { result, rerender } = renderHook(() => useAppFeatureFlagsStoreApi(), { wrapper });
    const saved: AppFeatureFlagStore = { flags: [{ flag: FLAG_A, enabled: true }] };

    act(() => result.current.setState(saved));
    setUser({ is_admin: false });
    rerender();
    act(() => result.current.setState(defaults));

    expect(localStorage.getItem('flags')).toBe(JSON.stringify(saved));
  });

  it('keeps only one active persistence subscription in Strict Mode', () => {
    setUser({ is_admin: true });
    const defaults: AppFeatureFlagStore = { flags: [] };
    const wrapper = ({ children }: PropsWithChildren) => (
      <StrictMode>
        <AppFeatureFlagsStoreProvider>
          <AppFeatureFlagsProvider storageKey="flags" defaultState={defaults}>
            {children}
          </AppFeatureFlagsProvider>
        </AppFeatureFlagsStoreProvider>
      </StrictMode>
    );
    const { result } = renderHook(() => useAppFeatureFlagsStoreApi(), { wrapper });
    const save = vi.spyOn(Storage.prototype, 'setItem');

    act(() => result.current.setState({ flags: [{ flag: FLAG_A, enabled: true }] }));

    expect(save).toHaveBeenCalledTimes(1);
  });
});
