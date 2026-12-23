import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import useALContext from 'core/config/useALContext';
import { createAppRoute, useAppPathParams } from 'core/router';
import { TableOfContentLayout } from 'features/table-of-content';
import { useTableOfContent } from 'features/table-of-content/table-of-content.providers';
import { memo, useCallback, useEffect } from 'react';
import { ForbiddenPage } from 'routes/forbidden/forbidden.page';
import { DefaultMetadataSection } from 'routes/settings/components/DefaultMetadata';
import { ExternalSourcesSection } from 'routes/settings/components/ExternalSources';
import { HeaderSection } from 'routes/settings/components/Header';
import { InterfaceSection } from 'routes/settings/components/Interface';
import { LeftNav } from 'routes/settings/components/LeftNav';
import { RightNav } from 'routes/settings/components/RightNav';
import { ServicesSection } from 'routes/settings/components/Services';
import { SubmissionOptionsSection, SubmissionProfileDescription } from 'routes/settings/components/Submission';
import { FormProvider, useForm } from 'routes/settings/settings.form';
import {
  hasDifferentPreviousSubmissionValues,
  initializeSettings,
  loadDefaultProfile,
  loadSubmissionProfile,
  resetPreviousSubmissionValues
} from 'routes/settings/settings.utils';
import { PageLayout } from 'ui/layouts/PageLayout';

export const SettingsContent = memo(() => {
  const form = useForm();
  const { rootRef, headerRef } = useTableOfContent();
  const { tab: tabParam } = useAppPathParams<'/settings/:tab'>();
  const { user: currentUser, configuration, settings } = useALContext();

  const handleProfileChange = useCallback(() => {
    let s = form.getFieldValue('settings');
    const tab = form.getFieldValue('state.tab');
    const userSettings = form.getFieldValue('user');

    if (!s || !tab || !userSettings) return;

    if (tab === 'interface') s = form.getFieldValue('settings');
    else if (tab === 'default') s = loadDefaultProfile(s, userSettings, currentUser);
    else s = loadSubmissionProfile(s, userSettings, configuration.submission.profiles, currentUser, tab);

    form.setFieldValue('settings', s);
    form.setFieldValue('state.tab', tab);
  }, [configuration.submission.profiles, currentUser, form]);

  useEffect(() => {
    if (tabParam === form.getFieldValue('state.tab')) return;
    const currentSettings = form.getFieldValue('settings');
    if (currentSettings && hasDifferentPreviousSubmissionValues(currentSettings)) {
      form.setFieldValue('settings', resetPreviousSubmissionValues(currentSettings));
    }
    form.setFieldValue('state.tab', tabParam);
    handleProfileChange();
  }, [form, handleProfileChange, tabParam]);

  useEffect(() => {
    form.setFieldValue('state.disabled', !currentUser.is_admin && !currentUser.roles.includes('self_manage'));
    form.setFieldValue('state.customize', currentUser.is_admin || currentUser.roles.includes('submission_customize'));

    form.setFieldValue('user', settings);
    form.setFieldValue('settings', initializeSettings(settings));
    handleProfileChange();
  }, [currentUser.is_admin, currentUser.roles, form, handleProfileChange, settings]);

  if (!currentUser.is_admin && !currentUser.roles.includes('self_manage')) return <ForbiddenPage />;
  else
    return (
      <form.Subscribe
        selector={state => [state.values.state.tab, !!state.values.settings] as const}
        children={([tab, hasSettings]) => (
          <PageLayout
            rootRef={rootRef}
            headerRef={headerRef}
            header={!hasSettings ? null : <HeaderSection />}
            leftNav={!hasSettings ? null : <LeftNav />}
            rightNav={!hasSettings ? null : <RightNav />}
          >
            {!hasSettings ? null : tab in settings.submission_profiles ? (
              <>
                <SubmissionProfileDescription />
                <SubmissionOptionsSection />
                <ServicesSection />
              </>
            ) : (
              <>
                <InterfaceSection />
                <ExternalSourcesSection />
                <DefaultMetadataSection />
              </>
            )}
          </PageLayout>
        )}
      />
    );
});

SettingsContent.displayName = 'SettingsContent';

export const SettingsPage = memo(() => (
  <TableOfContentLayout>
    <FormProvider>
      <SettingsContent />
    </FormProvider>
  </TableOfContentLayout>
));

SettingsPage.displayName = 'SettingsPage';

export const SettingsRoute = createAppRoute({
  component: SettingsPage,

  path: '/settings/:tab',
  params: s => ({
    tab: s.string('')
  }),

  shortname: location => ['app_route.settings_tab.shortname', { ns: 'settings', tab: location.path.tab }],
  fullname: location => ['app_route.settings_tab.fullname', { ns: 'settings', tab: location.path.tab }],
  shorticon: () => <SettingsOutlinedIcon />,
  fullicon: () => <SettingsOutlinedIcon />,

  forbidden: (_location, config) => !config.user.is_admin && !config.user.roles.includes('self_manage')
});

export const SettingsRootRoute = createAppRoute({
  component: SettingsPage,

  path: '/settings',

  shortname: () => ['app_route.settings_root.shortname', { ns: 'settings' }],
  fullname: () => ['app_route.settings_root.fullname', { ns: 'settings' }],
  shorticon: () => <SettingsOutlinedIcon />,
  fullicon: () => <SettingsOutlinedIcon />,

  forbidden: (_location, config) => !config.user.is_admin && !config.user.roles.includes('self_manage')
});
