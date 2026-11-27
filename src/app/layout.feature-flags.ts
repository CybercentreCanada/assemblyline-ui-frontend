import type { AppFeatureFlagDefinition, AppFeatureFlagStore } from 'layout/feature-flags';
import { createAppFeatureFlags } from 'layout/feature-flags';

/** localStorage key under which the feature flags are saved. */
export const FEATURE_FLAGS_STORAGE_KEY = 'assemblyline.featureFlags';

// Assemblyline feature flags defined here

// Dev note: Be sure to add the descriptionKey to the `core.i18n` translation files

/**
 * Every feature flag definition of the application. Add new flags to this list: their names are then the only values
 * accepted (and autocompleted) by the typed hooks and component exported below.
 * @example
 * { flag: 'foo', descriptionKey: 'feature_flags.definition.foo', state: 'alpha' }
 */
export const ALL_FEATURE_FLAG_DEFINITIONS = [
  // Add flags to this list
] as const satisfies readonly AppFeatureFlagDefinition[];

/**
 * Flag-typed versions of the feature flag hooks and component, restricted to the names in ALL_FEATURE_FLAG_DEFINITIONS.
 * Use these in the application instead of the untyped ones from 'layout/feature-flags'.
 */
export const { AppFeatureFlagEnabled, useIsAppFeatureFlagEnabled, useToggleAppFeatureFlag, useUpdateAppFeatureFlag } =
  createAppFeatureFlags(ALL_FEATURE_FLAG_DEFINITIONS);

/** Feature flag store used when nothing valid is saved: every defined flag starts disabled. */
export const DEFAULT_FEATURE_FLAG_STATE: AppFeatureFlagStore = {
  flags: ALL_FEATURE_FLAG_DEFINITIONS.map((def: AppFeatureFlagDefinition) => ({ flag: def.flag, enabled: false }))
};
