import type { AppFeatureFlag, AppFeatureFlagIdentifier } from 'layout/feature-flag/feature-flag.models';
import { useAppFeatureFlagStore, useAppSetFeatureFlagStore } from 'layout/feature-flag/feature-flag.providers';
import { useCallback } from 'react';

/**
 * @name useAppFeatureFlags
 * @description Returns the feature flags from the store.
 * @returns Current feature flags.
 */
export const useAppFeatureFlags = (): AppFeatureFlag[] => useAppFeatureFlagStore(store => store.flags);

/**
 * @name useIsAppFeatureFlagEnabled
 * @description Hook that checks if the specified feature flag is enabled. Unknown flags are resolved as disabled.
 * @param flag - Feature flag to check
 * @returns Whether the feature flag is enabled
 */
export const useIsAppFeatureEnabled = (flag: AppFeatureFlagIdentifier): boolean => {
  return useAppFeatureFlagStore(store => {
    const found = store.flags.find(f => f.flag === flag);
    return found ? found.enabled : false;
  });
};

/**
 * @name updateFeatureFlag
 * @description Updates the specified feature flag in the existing list of feature flags. If the flag does not exist, it will be added.
 * @param existing Current list of feature flags
 * @param toUpdate Feature flag to update
 * @param resolveEnabled Function that resolves the new enabled state based on the current state
 * @returns Updated list of feature flags
 */
const updateFeatureFlag = (
  existing: AppFeatureFlag[],
  toUpdate: AppFeatureFlagIdentifier,
  resolveEnabled: (current: boolean) => boolean
): AppFeatureFlag[] => {
  const index = existing.findIndex(entry => entry.flag === toUpdate);
  const flag = existing[index];
  const enabled = resolveEnabled(flag?.enabled ?? false);

  if (!flag) {
    return [...existing, { flag: toUpdate, enabled }];
  }

  return existing.map((entry, entryIndex) => (entryIndex === index ? { ...entry, enabled } : entry));
};

/**
 * @name useUpdateAppFeatureFlag
 * @description Hook that returns a function to update a feature flag. If the feature flag is not present in the store, it will be added with the specified enabled state.
 * @returns Function that sets the enabled state of a feature flag
 */
export const useUpdateAppFeatureFlag = () => {
  const setFeatureFlags = useAppSetFeatureFlagStore();

  return useCallback(
    (flag: AppFeatureFlagIdentifier, enabled: boolean) =>
      setFeatureFlags(store => ({
        flags: updateFeatureFlag(store.flags, flag, () => enabled)
      })),
    [setFeatureFlags]
  );
};

/**
 * @name useToggleAppFeatureFlag
 * @description Hook that returns a function to toggle a feature flag. If the feature flag is not present in the store, it will be added with an enabled state of true.
 * @returns Function that toggles the enabled state of a feature flag
 */
export const useToggleAppFeatureFlag = () => {
  const setFeatureFlags = useAppSetFeatureFlagStore();

  return useCallback(
    (flag: AppFeatureFlagIdentifier) =>
      setFeatureFlags(store => ({
        flags: updateFeatureFlag(store.flags, flag, current => !current)
      })),
    [setFeatureFlags]
  );
};
