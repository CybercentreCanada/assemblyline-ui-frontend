import type { AppFeatureFlagStore } from 'layout/feature-flag/feature-flag.models';
import { z } from 'zod';

/*
 * Utility functions for loading and saving feature flags to localStorage.
 *
 * Kept separate from the provider to allow for alternative storage mechanisms in the future.
 */

// Has the same structure as AppFeatureFlagStore
const FEATURE_FLAG_STORE_SCHEMA = z.object({ flags: z.array(z.object({ flag: z.string(), enabled: z.boolean() })) });

/**
 * @name loadAppFeatureFlags
 * @description Loads the feature flag store from localStorage and merges it with the default state: flags missing from storage keep their default value, flags no longer in the default state are dropped, and stored `enabled` values are kept.
 * Falls back to the default state when nothing is stored, when the stored value is invalid, or when localStorage is unavailable.
 * @param storageKey - localStorage key under which the feature flag store is saved
 * @param defaultState - Feature flag store defining the known flags and their default values
 * @returns The merged feature flag store, or defaultState
 */
export const loadFeatureFlags = (storageKey: string, defaultState: AppFeatureFlagStore): AppFeatureFlagStore => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return defaultState;

    const savedState = FEATURE_FLAG_STORE_SCHEMA.parse(JSON.parse(raw));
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
 */
export const saveFeatureFlags = (storageKey: string, featureFlags: AppFeatureFlagStore) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(featureFlags));
  } catch {
    // Failed to save Feature Flags to localStorage; no-op
  }
};
