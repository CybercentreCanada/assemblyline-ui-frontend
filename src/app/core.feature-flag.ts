import type { AppFeatureFlagDefinition, AppFeatureFlagStore } from 'layout/feature-flag';

export const FEATURE_FLAGS_STORAGE_KEY = 'assemblyline.featureFlags';

// Assemblyline feature flags defined here

// Add the descriptionKey to both core.i18n translation JSON files.

// EX:
// export const FOO_FLAG: AppFeatureFlagIdentifier = 'foo';
// export const FOO_FLAG_DEF: AppFeatureFlagDefinition = {
//   flag: FOO_FLAG,
//   descriptionKey: 'featureFlags.definition.foo',
//   state: 'alpha'
// };

export const ALL_FEATURE_FLAG_DEFINITIONS: AppFeatureFlagDefinition[] = [
  // Add flags to this list
  // FOO_FLAG_DEF,
];

export const DEFAULT_FEATURE_FLAG_STATE: AppFeatureFlagStore = {
  flags: ALL_FEATURE_FLAG_DEFINITIONS.map(def => ({ flag: def.flag, enabled: false }))
};
