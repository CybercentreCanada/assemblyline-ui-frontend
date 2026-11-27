import type { AppFeatureFlag, AppFeatureFlagType } from 'layout/feature-flags/feature-flags.models';
import { useAppFeatureFlagsStore, useAppSetFeatureFlagsStore } from 'layout/feature-flags/feature-flags.providers';
import { useCallback } from 'react';

/**
 * @name useAppFeatureFlags
 * @description Returns the feature flags from the store.
 * @returns Current feature flags.
 */
export const useAppFeatureFlags = (): AppFeatureFlag[] => useAppFeatureFlagsStore(store => store.flags);

/**
 * @name useIsAppFeatureFlagEnabled
 * @description Hook that checks if the specified feature flag is enabled. Unknown flags are resolved as disabled.
 * @param flag - Feature flag to check
 * @returns Whether the feature flag is enabled
 */
export const useIsAppFeatureFlagEnabled = (flag: AppFeatureFlagType): boolean => {
  return useAppFeatureFlagsStore(store => {
    const found = store.flags.find(f => f.flag === flag);
    return found ? found.enabled : false;
  });
};

/**
 * @name useUpdateAppFeatureFlag
 * @description Hook that returns a function to update a feature flag. If the feature flag is not present in the store, it will be added with the specified enabled state.
 * @returns Function that sets the enabled state of a feature flag
 */
export const useUpdateAppFeatureFlag = () => {
  const setFeatureFlags = useAppSetFeatureFlagsStore();

  return useCallback(
    (flag: AppFeatureFlagType, enabled: boolean) =>
      setFeatureFlags(store => {
        const found = store.flags.findIndex(f => f.flag === flag);
        if (found === -1) {
          // Flag not found, push it to the store
          return { flags: [...store.flags, { flag, enabled }] };
        }

        // Flag found, update existing
        return {
          flags: store.flags.map((entry, index) => (index === found ? { ...entry, enabled } : entry))
        };
      }),
    [setFeatureFlags]
  );
};

/**
 * @name useToggleAppFeatureFlag
 * @description Hook that returns a function to toggle a feature flag. If the feature flag is not present in the store, it will be added with an enabled state of true.
 * @returns Function that toggles the enabled state of a feature flag
 */
export const useToggleAppFeatureFlag = () => {
  const setFeatureFlags = useAppSetFeatureFlagsStore();

  return useCallback(
    (flag: AppFeatureFlagType) =>
      setFeatureFlags(store => {
        const found = store.flags.findIndex(f => f.flag === flag);
        if (found === -1) {
          // Flag not found, push new enabled flag to store
          return { flags: [...store.flags, { flag, enabled: true }] };
        }

        // Flag found, toggle existing
        return {
          flags: store.flags.map((entry, index) => (index === found ? { ...entry, enabled: !entry.enabled } : entry))
        };
      }),
    [setFeatureFlags]
  );
};
