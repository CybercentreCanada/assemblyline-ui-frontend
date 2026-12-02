import { Delete } from '@mui/icons-material';
import { Button, FormControlLabel, Switch, Typography, useTheme, type Theme } from '@mui/material';
import useALContext from 'core/config/useALContext';
import PageFullSize from 'core/template/branding/AppPageCenter';
import type { AppFeatureFlagStore } from 'layout/feature-flags';
import {
  APP_FEATURE_FLAGS_EMPTY_STATE,
  AppFeatureFlagEnabled,
  AppFeatureFlagsProvider,
  AppFeatureFlagsStoreProvider,
  useIsAppFeatureFlagEnabled,
  useAppSetFeatureFlagsStore,
  useUpdateAppFeatureFlag
} from 'layout/feature-flags';
import type { ChangeEvent, CSSProperties } from 'react';
import { memo, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';
import { PageHeader } from 'ui/layouts/PageHeader';

const DEMO_KEY = 'assemblyline.development.feature-flags.preview';
const DEMO_FLAG = 'demo.flag' as AppFeatureFlags;
const DEMO_STATE: AppFeatureFlagStore = { flags: [{ flag: DEMO_FLAG, enabled: false }] };
const DELETE_ICON = <Delete />;

const DECLARE_EXAMPLE = `// app/layout.feature-flags.ts
export const APP_FEATURE_FLAGS_DEFINITIONS = [
  { flag: 'preview', descriptionKey: 'featureFlags.preview', state: 'alpha' }
] as const satisfies readonly AppFeatureFlagDefinition[];`;

const REGISTER_EXAMPLE = `// app/app.tsx
<AppFeatureFlagsProvider
  storageKey={APP_FEATURE_FLAGS_STORAGE_KEY}
  defaultState={APP_FEATURE_FLAGS_DEFAULT_STATE}
>
  <MyAppMain />
</AppFeatureFlagsProvider>`;

const HOOK_EXAMPLE = `import { useIsAppFeatureFlagEnabled } from 'layout/feature-flags';

const Preview = () => {
  const enabled = useIsAppFeatureFlagEnabled('preview');
  return <Typography color={enabled ? 'success' : 'error'}> Foo </Typography>;
};`;

const COMPONENT_EXAMPLE = `import { AppFeatureFlagEnabled, AppFeatureFlagSubscribe } from 'layout/feature-flags';

// Receives whether the flag is enabled; the children decide what to render
<AppFeatureFlagEnabled flag="preview">
  {enabled => (enabled ? <PreviewContent /> : null)}
</AppFeatureFlagEnabled>

// Receives the flag's definition combined with its enabled state
<AppFeatureFlagSubscribe flag="preview" definitions={APP_FEATURE_FLAGS_DEFINITIONS}>
  {({ descriptionKey, enabled, state }) => (enabled ? <PreviewContent state={state} /> : <Fallback />)}
</AppFeatureFlagSubscribe>`;

const codeStyle = (theme: Theme): CSSProperties => ({
  margin: 0,
  padding: theme.spacing(2),
  background: theme.palette.action.hover,
  borderRadius: theme.shape.borderRadius,
  overflowX: 'auto',
  maxWidth: '100%',
  fontSize: theme.typography.body2.fontSize,
  lineHeight: 1.6,
  tabSize: 2
});

const borderStyle = (theme: Theme): CSSProperties => ({
  padding: theme.spacing(2),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  minWidth: 0
});

/* Component Preview Content */
const ComponentPreviewContent = memo(() => {
  const { t } = useTranslation(['developmentFeatureFlags']);

  // Log on mount + unmount to showcase feature flag's power
  useEffect(() => {
    /* eslint-disable no-console */
    console.log('Preview content component mounted');
    return () => console.log('Preview content component unmounted');
    /* eslint-enable no-console */
  }, []);

  return <Typography>{t('demo.component.content')}</Typography>;
});

ComponentPreviewContent.displayName = 'ComponentPreviewContent';

/* Feature Flag Example */
const FeatureFlagExample = memo(() => {
  const { t } = useTranslation(['developmentFeatureFlags']);
  const theme = useTheme();
  const codeStyles = useMemo(() => codeStyle(theme), [theme]);
  const borderStyles = useMemo(() => borderStyle(theme), [theme]);
  const enabled = useIsAppFeatureFlagEnabled(DEMO_FLAG);
  const updateFlag = useUpdateAppFeatureFlag();
  const setStore = useAppSetFeatureFlagsStore();

  // Remove local storage key on component unmount
  useEffect(() => {
    return () => {
      localStorage.removeItem(DEMO_KEY);
    };
  }, []);

  const handleChange = useCallback(
    (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => updateFlag(DEMO_FLAG, checked),
    [updateFlag]
  );
  const handleClear = useCallback(() => setStore(APP_FEATURE_FLAGS_EMPTY_STATE), [setStore]);

  return (
    <section>
      <Typography variant="h5" component="h2">
        {t('demo.title')}
      </Typography>
      <Typography gutterBottom>{t('demo.title.sub')}</Typography>

      <section>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing(2),
            margin: theme.spacing(2)
          }}
        >
          <FormControlLabel control={<Switch checked={enabled} onChange={handleChange} />} label={t('demo.toggle')} />

          <Button startIcon={DELETE_ICON} onClick={handleClear}>
            {t('demo.clear')}
          </Button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: theme.spacing(2)
          }}
        >
          {/* useHook example */}
          <div style={borderStyles}>
            <Typography variant="h6" component="h3">
              {t('demo.hook.title')}
            </Typography>
            <Typography gutterBottom>{t('demo.hook.description')}</Typography>

            <section>
              <pre style={codeStyles}>
                <code>{HOOK_EXAMPLE}</code>
              </pre>
            </section>

            <section>
              <Typography sx={{ mt: 2 }}>{t('demo.value', { value: enabled.toString() })}</Typography>

              <div style={borderStyles}>
                <Typography color={enabled ? 'success' : 'error'}>{t('demo.hook.content')}</Typography>
              </div>
            </section>
          </div>

          {/* AppFeatureFlagEnabled component example */}
          <div style={borderStyles}>
            <Typography variant="h6" component="h3">
              {t('demo.component.title')}
            </Typography>
            <Typography gutterBottom>{t('demo.component.description')}</Typography>

            <section>
              <pre style={codeStyles}>
                <code>{COMPONENT_EXAMPLE}</code>
              </pre>
            </section>

            <section>
              <Typography sx={{ mt: 2 }}>
                {enabled ? t('demo.component.enabled') : t('demo.component.disabled')}
              </Typography>
              <Typography variant="subtitle2" gutterBottom>
                {t('demo.component.consoleHint')}
              </Typography>

              <div style={borderStyles}>
                <AppFeatureFlagEnabled flag={DEMO_FLAG}>
                  {isEnabled => (isEnabled ? <ComponentPreviewContent /> : null)}
                </AppFeatureFlagEnabled>
              </div>
            </section>
          </div>
        </div>
      </section>
    </section>
  );
});

FeatureFlagExample.displayName = 'FeatureFlagExample';

const DevelopmentFeatureFlags = memo(() => {
  const { t } = useTranslation(['developmentFeatureFlags']);
  const theme = useTheme();
  const codeStyles = useMemo(() => codeStyle(theme), [theme]);
  const borderStyles = useMemo(() => borderStyle(theme), [theme]);
  const { user: currentUser, configuration } = useALContext();

  // Remove local storage key on tab close/refresh
  useEffect(() => {
    const handleTabClose = () => {
      localStorage.removeItem(DEMO_KEY);
    };

    window.addEventListener('beforeunload', handleTabClose);

    return () => {
      window.removeEventListener('beforeunload', handleTabClose);
    };
  }, []);

  return !currentUser.is_admin || !['development', 'staging'].includes(configuration.system.type) ? (
    <Navigate to="/forbidden" replace />
  ) : (
    <PageFullSize margin={4}>
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          paddingBottom: theme.spacing(12),
          gap: theme.spacing(4)
        }}
      >
        <section>
          <PageHeader primary={t('title')} />
          <Typography>{t('title.sub')}</Typography>
        </section>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: theme.spacing(4)
          }}
        >
          <div style={borderStyles}>
            <Typography variant="h6" component="h3">
              {t('start.declare.title')}
            </Typography>
            <Typography gutterBottom>{t('start.declare.subtitle')}</Typography>

            <pre style={codeStyles}>
              <code>{DECLARE_EXAMPLE}</code>
            </pre>
          </div>

          <div style={borderStyles}>
            <Typography variant="h6" component="h3">
              {t('start.register.title')}
            </Typography>
            <Typography gutterBottom>{t('start.register.subtitle')}</Typography>

            <pre style={codeStyles}>
              <code>{REGISTER_EXAMPLE}</code>
            </pre>
          </div>
        </div>

        <section>
          <AppFeatureFlagsStoreProvider data={DEMO_STATE}>
            <AppFeatureFlagsProvider storageKey={DEMO_KEY} defaultState={DEMO_STATE}>
              <FeatureFlagExample />
            </AppFeatureFlagsProvider>
          </AppFeatureFlagsStoreProvider>
        </section>

        <section>
          <Typography variant="h5" component="h2">
            {t('definitions.title')}
          </Typography>
          <Typography gutterBottom>{t('definitions.subtitle')}</Typography>

          <ul>
            <li>
              <code>flag:</code> {t('definitions.flag')}
            </li>
            <li>
              <code>descriptionKey:</code> {t('definitions.descriptionKey')}
            </li>
            <li>
              <code>state:</code> {t('definitions.state')}
            </li>
          </ul>
        </section>

        <section>
          <Typography variant="h5" component="h2" gutterBottom>
            {t('security.title')}
          </Typography>
          <Typography>{t('security.description')}</Typography>
        </section>
      </div>
    </PageFullSize>
  );
});

DevelopmentFeatureFlags.displayName = 'DevelopmentFeatureFlags';

export default DevelopmentFeatureFlags;
