import type { AppFeatureFlagDefinition, AppFeatureFlagStore } from 'layout/feature-flag';

/** Storage key under which feature flags are persisted. */
export const APP_FEATURE_FLAGS_STORAGE_KEY = 'assemblyline.featureFlags';

// Add the descriptionKey to both core.i18n translation JSON files.

/**
 * @name APP_FEATURE_FLAG_DEFINITIONS
 * @description Every feature flag definition of the application. Add new flags to this list.
 * @example
 * { flag: 'foo', descriptionKey: 'feature_flags.definition.foo', state: 'alpha' }
 */
export const APP_FEATURE_FLAG_DEFINITIONS: AppFeatureFlagDefinition[] = [
  // Add flags to this list
];

export const APP_FEATURE_FLAG_DEFAULT_STATE: AppFeatureFlagStore = {
  flags: APP_FEATURE_FLAG_DEFINITIONS.map(def => ({ flag: def.flag, enabled: false }))
};
