import type { AppFeatureFlag } from 'layout/feature-flags/feature-flags.models';
import { useAppFeatureFlagsStore, useAppSetFeatureFlagsStore } from 'layout/feature-flags/feature-flags.providers';
import { setFeatureFlag, toggleFeatureFlag } from 'layout/feature-flags/feature-flags.utils';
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
export const useIsAppFeatureFlagEnabled = (flag: AppFeatureFlags): boolean => {
  return useAppFeatureFlagsStore(store => store.flags.find(entry => entry.flag === flag)?.enabled ?? false);
};

/**
 * @name useUpdateAppFeatureFlag
 * @description Hook that returns a function to update a feature flag. If the feature flag is not present in the store, it will be added with the specified enabled state.
 * @returns Function that sets the enabled state of a feature flag
 */
export const useUpdateAppFeatureFlag = () => {
  const setFeatureFlags = useAppSetFeatureFlagsStore();

  return useCallback(
    (flag: AppFeatureFlags, enabled: boolean) =>
      setFeatureFlags(store => ({ flags: setFeatureFlag(store.flags, flag, enabled) })),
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
    (flag: AppFeatureFlags) => setFeatureFlags(store => ({ flags: toggleFeatureFlag(store.flags, flag) })),
    [setFeatureFlags]
  );
};
