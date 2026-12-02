import type { AppFeatureFlagDefinition } from 'layout/feature-flags';
import { createFeatureFlagDefaultState } from 'layout/feature-flags/feature-flags.utils';

/** localStorage key under which administrators' feature flags are saved. */
export const APP_FEATURE_FLAGS_STORAGE_KEY = 'assemblyline.featureFlags';

// Dev note: Be sure to add the descriptionKey to the `core.i18n` translation files

/**
 * @name APP_FEATURE_FLAGS_DEFINITIONS
 * @description Every feature flag definition of the application. Add new flags to this list.
 * @example
 * { flag: 'foo', descriptionKey: 'feature_flags.definition.foo', state: 'alpha' }
 */
export const APP_FEATURE_FLAGS_DEFINITIONS = [] as const satisfies readonly AppFeatureFlagDefinition[];

declare global {
  /** Names of the feature flags listed in APP_FEATURE_FLAGS_DEFINITIONS. */
  type AppFeatureFlags = (typeof APP_FEATURE_FLAGS_DEFINITIONS)[number]['flag'];
}

/** Feature flag store used until an administrator overrides a flag: each flag has the `enabled` value of its definition, or is disabled. */
export const APP_FEATURE_FLAGS_DEFAULT_STATE = createFeatureFlagDefaultState(APP_FEATURE_FLAGS_DEFINITIONS);
