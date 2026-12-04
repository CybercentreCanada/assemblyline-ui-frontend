export type AppFeatureFlagIdentifier = string;

export type AppFeatureFlagDefinition = {
  flag: AppFeatureFlagIdentifier;
  descriptionKey: string;
  state: 'alpha' | 'beta';
};

export type AppFeatureFlag = {
  flag: AppFeatureFlagIdentifier;
  enabled: boolean;
};

export type AppFeatureFlagStore = {
  flags: AppFeatureFlag[];
};

export const APP_FEATURE_FLAGS_EMPTY_STATE: AppFeatureFlagStore = { flags: [] };
