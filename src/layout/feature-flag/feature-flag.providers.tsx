import useALContext from 'core/config/useALContext';
import { createAppStore } from 'features/store';
import { isUserFeatureFlagAdmin } from 'layout/feature-flag/feature-flag.guard';
import type { AppFeatureFlagStore } from 'layout/feature-flag/feature-flag.models';
import { APP_FEATURE_FLAGS_EMPTY_STATE } from 'layout/feature-flag/feature-flag.models';
import { loadFeatureFlags, saveFeatureFlags } from 'layout/feature-flag/feature-flag.persistence';
import type { PropsWithChildren } from 'react';
import { memo, useEffect } from 'react';

export const {
  StoreProvider: AppFeatureFlagStoreProvider,
  useStore: useAppFeatureFlagStore,
  useSetStore: useAppSetFeatureFlagStore,
  useStoreApi: useAppFeatureFlagStoreApi
} = createAppStore(APP_FEATURE_FLAGS_EMPTY_STATE);

AppFeatureFlagStoreProvider.displayName = 'AppFeatureFlagStoreProvider';

export type AppFeatureFlagProviderProps = PropsWithChildren<{
  storageKey: string;
  defaultState: AppFeatureFlagStore;
}>;

/**
 * @name AppFeatureFlagProvider
 * @description Loads the feature flags from persisted storage into the store and saves store changes back to storage. Only active for feature flag administrators; children render without waiting for the flags to load.
 */
export const AppFeatureFlagProvider = memo(({ children, storageKey, defaultState }: AppFeatureFlagProviderProps) => {
  const featureFlagStoreApi = useAppFeatureFlagStoreApi();
  const setFeatureFlagStore = useAppSetFeatureFlagStore();
  const { user } = useALContext();

  // Load feature flags from storage if the user is an admin
  // If user is not an admin, no-op
  useEffect(() => {
    if (!isUserFeatureFlagAdmin(user)) return;

    setFeatureFlagStore(loadFeatureFlags(storageKey, defaultState));
  }, [setFeatureFlagStore, storageKey, user]);

  // Subscribe to feature flag store changes and save to storage
  // only if the user is an admin
  useEffect(() => {
    if (!isUserFeatureFlagAdmin(user)) return;

    // Return the function callback to unsubscribe from store changes on unmount
    return featureFlagStoreApi.subscribe(store => {
      if (!store) return;

      saveFeatureFlags(storageKey, store);
    });
  }, [featureFlagStoreApi, storageKey, user]);

  // Don't wait for feature flags to be loaded before rendering children
  return <>{children}</>;
});

AppFeatureFlagProvider.displayName = 'AppFeatureFlagProvider';
