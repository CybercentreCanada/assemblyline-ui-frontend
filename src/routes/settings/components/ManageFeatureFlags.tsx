import { Typography, useTheme } from '@mui/material';
import useMySnackbar from 'core/snackbar/snackbar.hooks';
import type { AppFeatureFlag, AppFeatureFlagDefinition } from 'layout/feature-flags';
import { useAppFeatureFlags, useUpdateAppFeatureFlag } from 'layout/feature-flags';
import { memo, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BooleanListInput } from 'ui/list-inputs/BooleanListInput';
import { List } from 'ui/list/List';
import { ListHeader } from 'ui/list/ListHeader';

/** Feature flag definition combined with its current enabled state. */
type FeatureFlagDefinitionState = AppFeatureFlagDefinition & AppFeatureFlag;

/** Props of the ManageFeatureFlags component. */
export type ManageFeatureFlagProps = {
  /** Feature flag definitions that can be toggled. */
  definitions: readonly AppFeatureFlagDefinition[];
};

/**
 * @name ManageFeatureFlags
 * @description Lists the feature flag definitions with a toggle for each one and shows a message when a flag is updated.
 */
export const ManageFeatureFlags = memo(({ definitions }: ManageFeatureFlagProps) => {
  const { t } = useTranslation(['featureFlags', 'translation']);
  const theme = useTheme();
  const { showSuccessMessage } = useMySnackbar();

  const updateFeatureFlag = useUpdateAppFeatureFlag();
  const storeFlags = useAppFeatureFlags();

  const flagDefs = useMemo<FeatureFlagDefinitionState[]>(
    () =>
      definitions
        .toSorted((a, b) => a.flag.localeCompare(b.flag))
        .map(definition => {
          const enabled = storeFlags.find(flag => flag.flag === definition.flag)?.enabled ?? false;
          return { ...definition, flag: definition.flag as AppFeatureFlags, enabled };
        }),
    [definitions, storeFlags]
  );

  const updateFlag = useCallback(
    (flag: AppFeatureFlags, enabled: boolean) => {
      updateFeatureFlag(flag, enabled);
      showSuccessMessage(t('flag-updated'));
    },
    [showSuccessMessage, updateFeatureFlag, t]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', rowGap: theme.spacing(2) }}>
      <ListHeader
        id="feature-flags"
        primary={t('title')}
        secondary={t('title.sub')}
        slotProps={{ primary: { className: 'Anchor', variant: 'h6' } }}
      />
      {flagDefs.length === 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Typography variant="body2">{t('no-flags')}</Typography>
        </div>
      ) : (
        <List>
          {flagDefs.map(({ flag, descriptionKey, state, enabled }, index) => (
            <BooleanListInput
              divider={index < flagDefs.length - 1}
              key={flag}
              primary={
                <span style={{ display: 'flex', alignItems: 'baseline', gap: theme.spacing(1) }}>
                  <Typography component="span" variant="body1">
                    {flag}
                  </Typography>

                  <Typography
                    component="span"
                    variant="caption"
                    sx={{
                      color: state === 'alpha' ? theme.palette.warning.main : theme.palette.info.main
                    }}
                  >
                    ({t(`state.${state}`)})
                  </Typography>
                </span>
              }
              secondary={t(descriptionKey, { ns: 'translation' })}
              value={enabled}
              onChange={(_, checked) => updateFlag(flag, checked)}
            />
          ))}
        </List>
      )}
    </div>
  );
});

ManageFeatureFlags.displayName = 'ManageFeatureFlags';
