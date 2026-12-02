import useALContext from 'core/config/useALContext';
import { createAppStore } from 'features/store';
import type { AppFeatureFlagStore } from 'layout/feature-flags/feature-flags.models';
import { APP_FEATURE_FLAGS_EMPTY_STATE } from 'layout/feature-flags/feature-flags.models';
import {
  getFeatureFlagOverrides,
  isUserFeatureFlagAdmin,
  loadAppFeatureFlags,
  saveAppFeatureFlags
} from 'layout/feature-flags/feature-flags.utils';
import type { PropsWithChildren } from 'react';
import { memo, useEffect } from 'react';

export const {
  /** Provides an isolated feature flag store to its children. */
  StoreProvider: AppFeatureFlagsStoreProvider,
  /** Selects a value from the feature flag store. */
  useStore: useAppFeatureFlagsStore,
  /** Returns the setter that updates the feature flag store. */
  useSetStore: useAppSetFeatureFlagsStore,
  /** Returns the feature flag store API (get, set and subscribe). */
  useStoreApi: useAppFeatureFlagsStoreApi
} = createAppStore(APP_FEATURE_FLAGS_EMPTY_STATE);

AppFeatureFlagsStoreProvider.displayName = 'AppFeatureFlagsStoreProvider';

/** Props of the AppFeatureFlagsProvider component. */
export type AppFeatureFlagsProviderProps = PropsWithChildren<{
  /** Feature flag store holding the default enabled states; saved flags are merged into it. */
  defaultState: AppFeatureFlagStore;
  /** localStorage key under which the feature flags are loaded and saved. */
  storageKey: string;
}>;

/**
 * @name AppFeatureFlagsProvider
 * @description Loads the feature flags from localStorage into the store and saves store changes back to localStorage. Only flags that differ from `defaultState` are saved, so a changed default reaches everyone who did not override it. Only active for feature flag administrators; children render without waiting for the flags to load.
 */
export const AppFeatureFlagsProvider = memo(({ children, storageKey, defaultState }: AppFeatureFlagsProviderProps) => {
  const featureFlagStoreApi = useAppFeatureFlagsStoreApi();
  const setFeatureFlagStore = useAppSetFeatureFlagsStore();
  const { user } = useALContext();

  // Load feature flags from localStorage if the user is an admin
  // If user is not an admin, no-op
  useEffect(() => {
    if (!isUserFeatureFlagAdmin(user)) return;

    setFeatureFlagStore(loadAppFeatureFlags(storageKey, defaultState));
  }, [defaultState, setFeatureFlagStore, storageKey, user]);

  // Subscribe to feature flag store changes and save the overrides to localStorage
  // only if the user is an admin
  useEffect(() => {
    if (!isUserFeatureFlagAdmin(user)) return;

    // Return the function callback to unsubscribe from store changes on unmount
    return featureFlagStoreApi.subscribe(store => {
      if (!store) return;

      saveAppFeatureFlags(storageKey, getFeatureFlagOverrides(store, defaultState));
    });
  }, [defaultState, featureFlagStoreApi, storageKey, user]);

  // Don't wait for feature flags to be loaded before rendering children
  return <>{children}</>;
});

AppFeatureFlagsProvider.displayName = 'AppFeatureFlagsProvider';
