export type AppFeatureFlagIdentifier = string;

/** Description/metadata of a feature flag */
export type AppFeatureFlagDefinition = {
  flag: AppFeatureFlagIdentifier;
  /** Translation key, in the `translation` namespace, describing what the flag controls. */
  descriptionKey: string;
  /** Maturity of the feature behind the flag */
  state: 'alpha' | 'beta';
};

/** Structure representing the state of a feature flag (persisted to the store) */
export type AppFeatureFlag = {
  flag: AppFeatureFlagIdentifier;
  enabled: boolean;
};

export type AppFeatureFlagStore = {
  flags: AppFeatureFlag[];
};

export const APP_FEATURE_FLAGS_EMPTY_STATE: AppFeatureFlagStore = { flags: [] };
