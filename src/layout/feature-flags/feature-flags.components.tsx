import { useIsAppFeatureFlagEnabled } from 'layout/feature-flags/feature-flags.hooks';
import type { AppFeatureFlag, AppFeatureFlagDefinition } from 'layout/feature-flags/feature-flags.models';
import type { ReactNode } from 'react';
import { memo, useMemo } from 'react';

//*****************************************************************************************
// AppFeatureFlagEnabled
//*****************************************************************************************

/** Props of the AppFeatureFlagEnabled component. */
export type AppFeatureFlagEnabledProps = {
  /** Render function called with whether the feature flag is enabled. */
  children: (enabled: boolean) => ReactNode;
  /** Feature flag whose enabled state is passed to children. */
  flag: AppFeatureFlags;
};

/**
 * @name AppFeatureFlagEnabled
 * @description Subscribes to a feature flag and always renders the result of the children function, passing it whether the flag is enabled. The children decide what to render.
 */
export const AppFeatureFlagEnabled = memo(({ children, flag }: AppFeatureFlagEnabledProps) => {
  const enabled = useIsAppFeatureFlagEnabled(flag);

  return <>{children(enabled)}</>;
});

AppFeatureFlagEnabled.displayName = 'AppFeatureFlagEnabled';

//*****************************************************************************************
// AppFeatureFlagSubscribe
//*****************************************************************************************

/** Props of the AppFeatureFlagSubscribe component. */
export type AppFeatureFlagSubscribeProps = {
  /** Render function called with the flag's definition combined with its enabled state from the store. */
  children: (flag: AppFeatureFlag & AppFeatureFlagDefinition) => ReactNode;
  /** Feature flag definitions the flag is looked up in. */
  definitions: readonly AppFeatureFlagDefinition[];
  /** Feature flag to subscribe to. */
  flag: AppFeatureFlags;
};

/**
 * @name AppFeatureFlagSubscribe
 * @description Subscribes to a feature flag and renders the result of the children function, passing it the flag's definition combined with its enabled state from the store. Renders nothing when the flag has no definition.
 */
export const AppFeatureFlagSubscribe = memo(({ children, definitions, flag }: AppFeatureFlagSubscribeProps) => {
  const enabled = useIsAppFeatureFlagEnabled(flag);

  const subscribed = useMemo<(AppFeatureFlag & AppFeatureFlagDefinition) | null>(() => {
    const definition = definitions.find(entry => entry.flag === flag);
    return definition ? { ...definition, flag, enabled } : null;
  }, [definitions, enabled, flag]);

  return subscribed ? <>{children(subscribed)}</> : null;
});

AppFeatureFlagSubscribe.displayName = 'AppFeatureFlagSubscribe';
