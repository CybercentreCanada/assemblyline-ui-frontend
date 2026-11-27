import { AppFeatureFlagEnabled } from 'layout/feature-flags/feature-flags.components';
import type { AppFeatureFlagEnabledProps } from 'layout/feature-flags/feature-flags.components';
import {
  useIsAppFeatureFlagEnabled,
  useToggleAppFeatureFlag,
  useUpdateAppFeatureFlag
} from 'layout/feature-flags/feature-flags.hooks';
import type { AppFeatureFlagDefinition } from 'layout/feature-flags/feature-flags.models';
import type { NamedExoticComponent } from 'react';

/**
 * @name createAppFeatureFlags
 * @description Creates feature flag hooks and a component that only accept the flag names listed in the definitions, so TypeScript validates and autocompletes them. Adding a definition makes its name available everywhere the returned hooks and component are used.
 * @param definitions - Feature flag definitions; their `flag` values become the accepted flag names
 * @returns The definitions along with flag-typed versions of the hooks and AppFeatureFlagEnabled
 */
export const createAppFeatureFlags = <const D extends readonly AppFeatureFlagDefinition[]>(definitions: D) => {
  type Flag = D[number]['flag'];

  return {
    definitions,
    AppFeatureFlagEnabled: AppFeatureFlagEnabled as NamedExoticComponent<AppFeatureFlagEnabledProps<Flag>>,
    useIsAppFeatureFlagEnabled: useIsAppFeatureFlagEnabled as (flag: Flag) => boolean,
    useToggleAppFeatureFlag: useToggleAppFeatureFlag as () => (flag: Flag) => void,
    useUpdateAppFeatureFlag: useUpdateAppFeatureFlag as () => (flag: Flag, enabled: boolean) => void
  };
};
