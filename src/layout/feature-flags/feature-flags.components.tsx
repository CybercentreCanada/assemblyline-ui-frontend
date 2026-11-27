import { useIsAppFeatureFlagEnabled } from 'layout/feature-flags/feature-flags.hooks';
import type { AppFeatureFlagType } from 'layout/feature-flags/feature-flags.models';
import type { PropsWithChildren } from 'react';
import { memo } from 'react';

/** Props of the AppFeatureFlagEnabled component. */
export type AppFeatureFlagEnabledProps<F extends AppFeatureFlagType = AppFeatureFlagType> = PropsWithChildren<{
  /** Feature flag controlling whether children are rendered. */
  flag: F;
}>;

/**
 * @name AppFeatureFlagEnabled
 * @description Renders children only if the specified feature flag is enabled.
 */
export const AppFeatureFlagEnabled = memo(({ children, flag }: AppFeatureFlagEnabledProps) => {
  const enabled = useIsAppFeatureFlagEnabled(flag);

  return enabled ? <>{children}</> : null;
});

AppFeatureFlagEnabled.displayName = 'AppFeatureFlagEnabled';
