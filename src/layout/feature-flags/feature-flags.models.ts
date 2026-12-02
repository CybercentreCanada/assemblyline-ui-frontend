/** Static description of a feature flag that administrators can manage. */
export type AppFeatureFlagDefinition = {
  /** Translation key, in the `translation` namespace, describing what the flag controls. */
  descriptionKey: string;
  /** Enabled state the flag starts with until an administrator overrides it. Defaults to `false`. */
  enabled?: boolean;
  /** Identifier of the feature flag. */
  flag: string;
  /** Maturity of the feature behind the flag. */
  state: 'alpha' | 'beta';
};

/** Enabled state of a single feature flag. */
export type AppFeatureFlag = {
  /** Whether the feature behind the flag is enabled. */
  enabled: boolean;
  /** Identifier of the feature flag. */
  flag: AppFeatureFlags;
};

/** Feature flag state held in the store and persisted to localStorage. */
export type AppFeatureFlagStore = {
  /** Feature flags known to the store. */
  flags: AppFeatureFlag[];
};

/** Store state without any feature flags, used until the flags are loaded. */
export const APP_FEATURE_FLAGS_EMPTY_STATE: AppFeatureFlagStore = { flags: [] };
