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

export const AppFeatureFlagProvider = memo(({ children, storageKey, defaultState }: AppFeatureFlagProviderProps) => {
  const featureFlagStoreApi = useAppFeatureFlagStoreApi();
  const setFeatureFlagStore = useAppSetFeatureFlagStore();
  const { user } = useALContext();

  // Load feature flags from localStorage if the user is an admin
  // If user is not an admin, no-op
  useEffect(() => {
    if (!isUserFeatureFlagAdmin(user)) return;

    setFeatureFlagStore(loadFeatureFlags(storageKey, defaultState));
  }, [setFeatureFlagStore, storageKey, user]);

  // Subscribe to feature flag store changes and save to localStorage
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
