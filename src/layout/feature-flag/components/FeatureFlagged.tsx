import { useIsAppFeatureEnabled } from 'layout/feature-flag/feature-flag.hooks';
import type { AppFeatureFlagIdentifier } from 'layout/feature-flag/feature-flag.models';
import type { PropsWithChildren } from 'react';
import { memo } from 'react';

export type AppFeatureFlaggedProps = PropsWithChildren<{
  /** Feature flag controlling whether children are rendered. */
  flag: AppFeatureFlagIdentifier;
}>;

/**
 * @name AppFeatureFlagged
 * @description Renders children only if the specified feature flag is enabled.
 */
export const AppFeatureFlagged = memo(({ children, flag }: AppFeatureFlaggedProps) => {
  const enabled = useIsAppFeatureEnabled(flag);

  return enabled ? <>{children}</> : null;
});

AppFeatureFlagged.displayName = 'AppFeatureFlagged';
