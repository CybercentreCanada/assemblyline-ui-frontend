import type { AppFeatureFlagStore } from 'layout/feature-flags';

/** localStorage key under which the feature flags are saved. */
export const FEATURE_FLAGS_STORAGE_KEY = 'assemblyline.featureFlags';

// Assemblyline feature flags defined here

// Dev note: Be sure to add the descriptionKey to the `core.i18n` translation files

// EX:
// export const FOO_FLAG: AppFeatureFlagType = 'foo';
// export const FOO_FLAG_DEF: AppFeatureFlagDefinition = {
//   flag: FOO_FLAG,
//   descriptionKey: 'feature_flags.definition.foo',
//   state: 'alpha'
// };

/** Every feature flag definition of the application. */
export const ALL_FEATURE_FLAG_DEFINITIONS = [
  // Add flags to this list
  // FOO_FLAG_DEF,
];

/** Feature flag store used when nothing valid is saved: every defined flag starts disabled. */
export const DEFAULT_FEATURE_FLAG_STATE: AppFeatureFlagStore = {
  flags: ALL_FEATURE_FLAG_DEFINITIONS.map(def => ({ flag: def.flag, enabled: false }))
};
