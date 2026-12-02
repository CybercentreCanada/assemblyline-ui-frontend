import type {
  AppFeatureFlag,
  AppFeatureFlagDefinition,
  AppFeatureFlagStore
} from 'layout/feature-flags/feature-flags.models';
import { z } from 'zod';

/**
 * @name APP_FEATURE_FLAGS_STORE_SCHEMA
 * @description Zod schema validating the feature flag store read from localStorage. Has the same structure as AppFeatureFlagStore.
 */
const APP_FEATURE_FLAGS_STORE_SCHEMA = z.object({
  flags: z.array(z.object({ flag: z.string(), enabled: z.boolean() }))
});

/**
 * @name isUserFeatureFlagAdmin
 * @description Checks if the user is a feature flag admin.
 * @param user - User to check
 * @returns Whether the user is allowed to manage feature flags
 */
export const isUserFeatureFlagAdmin = (user: CustomUser): boolean => {
  return user?.is_admin ?? false;
};

/**
 * @name createFeatureFlagDefaultState
 * @description Builds the default feature flag store from the definitions: every flag starts with the `enabled` value of its definition, or disabled when the definition has none.
 * @param definitions - Feature flag definitions
 * @returns Feature flag store with one entry per definition
 */
export const createFeatureFlagDefaultState = (
  definitions: readonly AppFeatureFlagDefinition[]
): AppFeatureFlagStore => ({
  flags: definitions.map(({ enabled, flag }) => ({ flag: flag as AppFeatureFlags, enabled: enabled ?? false }))
});

/**
 * @name setFeatureFlag
 * @description Sets the enabled state of a feature flag. The flag is added when it is not in the list; entries other than the updated one keep their reference.
 * @param flags - Current feature flags
 * @param flag - Feature flag to set
 * @param enabled - New enabled state
 * @returns New list of feature flags
 */
export const setFeatureFlag = (flags: AppFeatureFlag[], flag: AppFeatureFlags, enabled: boolean): AppFeatureFlag[] => {
  const index = flags.findIndex(entry => entry.flag === flag);

  // Flag not found, add it
  if (index === -1) return [...flags, { flag, enabled }];

  // Flag found, update the existing entry
  return flags.map((entry, entryIndex) => (entryIndex === index ? { ...entry, enabled } : entry));
};

/**
 * @name toggleFeatureFlag
 * @description Toggles the enabled state of a feature flag. A flag that is not in the list is added as enabled.
 * @param flags - Current feature flags
 * @param flag - Feature flag to toggle
 * @returns New list of feature flags
 */
export const toggleFeatureFlag = (flags: AppFeatureFlag[], flag: AppFeatureFlags): AppFeatureFlag[] =>
  setFeatureFlag(flags, flag, !(flags.find(entry => entry.flag === flag)?.enabled ?? false));

/**
 * @name getFeatureFlagOverrides
 * @description Keeps only the feature flags whose enabled state differs from the default state, or that the default state does not know. Persisting only the overrides lets a changed default reach everyone who did not change that flag.
 * @param store - Current feature flag store
 * @param defaultState - Feature flag store holding the default enabled states
 * @returns Feature flag store holding only the overrides
 */
export const getFeatureFlagOverrides = (
  store: AppFeatureFlagStore,
  defaultState: AppFeatureFlagStore
): AppFeatureFlagStore => {
  const defaults = new Map(defaultState.flags.map(entry => [entry.flag, entry.enabled]));

  return { flags: store.flags.filter(entry => defaults.get(entry.flag) !== entry.enabled) };
};

/**
 * @name loadAppFeatureFlags
 * @description Loads the feature flag store from localStorage and merges it with the default state: flags missing from storage keep their default value, flags no longer in the default state are dropped, and stored `enabled` values are kept.
 * Falls back to the default state when nothing is stored, when the stored value is invalid, or when localStorage is unavailable.
 * @param storageKey - localStorage key under which the feature flag store is saved
 * @param defaultState - Feature flag store defining the known flags and their default values
 * @returns The merged feature flag store, or defaultState
 */
export const loadAppFeatureFlags = (storageKey: string, defaultState: AppFeatureFlagStore): AppFeatureFlagStore => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return defaultState;

    const savedState = APP_FEATURE_FLAGS_STORE_SCHEMA.parse(JSON.parse(raw));
    const savedFlags = new Map(savedState.flags.map(entry => [entry.flag, entry.enabled]));

    // Merge local storage result with default state
    return {
      flags: defaultState.flags.map(entry => ({ ...entry, enabled: savedFlags.get(entry.flag) ?? entry.enabled }))
    };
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
