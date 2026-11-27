import type { AppFeatureFlagStore } from 'layout/feature-flags/feature-flags.models';
import { z } from 'zod';

/**
 * @name FEATURE_FLAGS_STORE_SCHEMA
 * @description Zod schema validating the feature flag store read from localStorage. Has the same structure as AppFeatureFlagStore.
 */
const FEATURE_FLAGS_STORE_SCHEMA = z.object({ flags: z.array(z.object({ flag: z.string(), enabled: z.boolean() })) });

/**
 * @name isUserAppFeatureFlagAdmin
 * @description Checks if the user is a feature flag admin.
 * @param user - User to check
 * @returns Whether the user is allowed to manage feature flags
 */
export const isUserAppFeatureFlagAdmin = (user: CustomUser): boolean => {
  return user?.is_admin ?? false;
};

/**
 * @name loadAppFeatureFlags
 * @description Loads the feature flag store from localStorage and merges it with the default state: flags missing from storage are added with their default value, flags no longer in the default state are dropped, and stored `enabled` values are kept.
 * Falls back to the default state when nothing is stored, when the stored value is invalid, or when localStorage is unavailable.
 * @param storageKey - localStorage key under which the feature flag store is saved
 * @param defaultState - Feature flag store defining the known flags and their default values
 * @returns The merged feature flag store, or defaultState
 */
export const loadAppFeatureFlags = (storageKey: string, defaultState: AppFeatureFlagStore): AppFeatureFlagStore => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return defaultState;

    const savedState = FEATURE_FLAGS_STORE_SCHEMA.parse(JSON.parse(raw));
    const savedFlags = new Map(savedState.flags.map(entry => [entry.flag, entry]));

    // Merge local storage result with default state (don't update 'enabled' value)
    return { flags: defaultState.flags.map(entry => savedFlags.get(entry.flag) ?? entry) };
  } catch {
    // Feature Flags could not be parsed from localStorage; use defaults
    return defaultState;
  }
};

/**
 * @name saveAppFeatureFlags
 * @description Serializes the feature flag store as JSON and writes it to localStorage, overwriting any existing value. Errors (e.g. storage quota exceeded or localStorage unavailable) are silently ignored.
 * @param storageKey - localStorage key under which the feature flag store is saved
 * @param featureFlags - Feature flag store to persist
 * @returns void
 */
export const saveAppFeatureFlags = (storageKey: string, featureFlags: AppFeatureFlagStore): void => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(featureFlags));
  } catch {
    // Failed to save Feature Flags to localStorage; no-op
  }
};
