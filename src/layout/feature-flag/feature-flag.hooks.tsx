import type { AppFeatureFlag, AppFeatureFlagIdentifier } from 'layout/feature-flag/feature-flag.models';
import { useAppFeatureFlagStore, useAppSetFeatureFlagStore } from 'layout/feature-flag/feature-flag.providers';
import { useCallback } from 'react';

/**
 * Returns the feature flags from the store.
 *
 * @returns Current feature flags.
 */
export const useAppFeatureFlags = (): AppFeatureFlag[] => useAppFeatureFlagStore(store => store.flags);

/**
 * Hook that checks if the specified feature flag is enabled.
 *
 * @param flag AppFeatureFlagIdentifier
 * @returns boolean
 */
export const useIsAppFeatureEnabled = (flag: AppFeatureFlagIdentifier): boolean => {
  return useAppFeatureFlagStore(store => {
    const found = store.flags.find(f => f.flag === flag);
    return found ? found.enabled : false;
  });
};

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
 * Hook that returns a function to update a feature flag.
 *
 * If the feature flag is not present in the store, it will be added with the specified enabled state.
 *
 * @returns function to update a feature flag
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
 * Hook that returns a function to toggle a feature flag.
 *
 * If the feature flag is not present in the store, it will be added with an enabled state of true.
 *
 * @returns function to toggle a feature flag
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
