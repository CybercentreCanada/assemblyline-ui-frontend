// TODO: change syntax to "import type {theme}" to avoid potential problems like type-only imports being incorrectly bundled.
import { useClue } from '@cccsaurora/clue-ui';
import { DEFAULT_APP_CONFIG_STORE } from 'app/core.config';
import { DEFAULT_APP_INTERFACE_STORE } from 'app/core.interface';
import { APP_PREFERENCE_SCHEMA, APP_PREFERENCE_STORAGE_KEY, DEFAULT_APP_PREFERENCE_STORE } from 'app/core.preference';
import { useAppRoutes } from 'app/core.routes';
import useMyPreferences from 'app/useMyPreferences';
import useMySitemap from 'app/useMySitemap';
import { APIProvider } from 'core/api/api.providers';
import { useBootstrapQuery } from 'core/api/hooks/useBootstrapQuery';
import type { LoginParamsProps } from 'core/api/hooks/useMyAPI';
import { AppConfigStoreProvider } from 'core/config';
import useALContext from 'core/config/useALContext';
import { AppInterfaceStoreProvider } from 'core/interface';
import { AppPreferenceProvider, AppPreferenceStoreProvider } from 'core/preference';
import {
  AppLocationParamProvider,
  AppLocationParamStoreProvider,
  AppNavigationProvider,
  AppNavigationStoreProvider,
  AppPageKeyStoreProvider,
  AppRouterLayout,
  AppRouterPanelLayout,
  AppRouterProvider,
  AppRouterStoreProvider
} from 'core/router';
import type { AppPreferenceConfigs, AppSiteMapConfigs, AppTheme } from 'core/template/components/app/AppConfigs';
import AppProvider from 'core/template/components/app/AppProvider';
import type { AppUserService } from 'core/template/components/app/AppUserService';
import { useAppLayout } from 'core/template/components/app/hooks';
import { useAppSwitcher } from 'core/template/components/app/hooks/useAppSwitcher';
import useMyTheme from 'core/template/useMyTheme';
import useMyUser from 'layout/auth/auth.hooks';
import { LoadingPage } from 'layout/auth/loading/loading.route';
import { LockedPage } from 'layout/auth/locked/locked.route';
import { LoginPage } from 'layout/auth/log-in/log-in.route';
import { QuotaPage } from 'layout/auth/quota/quota.route';
import { ToSPage } from 'layout/auth/terms-of-service/terms-of-service.route';
import QuotaProvider from 'layout/quota/quota.providers';
import SafeResultsProvider from 'layout/safe-results/safe-results.providers';
import type { CustomUser } from 'models/api/user';
import type { PropsWithChildren } from 'react';
import React, { memo, useCallback, useEffect, useState } from 'react';
import setMomentFRLocale from 'shared/utils/moment-fr-locale';
import { getProvider, getSAMLData } from 'shared/utils/utils';

type PossibleApps = 'load' | 'locked' | 'login' | 'routes' | 'tos' | 'quota';

const MyAppMain = () => {
  const storedLoginParams = localStorage.getItem('loginParams');
  const defaultLoginParams = storedLoginParams ? JSON.parse(storedLoginParams) : null;

  const provider = getProvider();
  const samlData = getSAMLData();
  const { setUser, setConfiguration, user, configuration } = useALContext();
  const { setReady: setAppLayoutReady } = useAppLayout();
  const { setReady: setClueReady, setCustomIconify } = useClue();
  const { setItems } = useAppSwitcher();

  const [renderedApp, setRenderedApp] = useState<PossibleApps>(
    user ? 'routes' : provider || samlData ? 'login' : 'load'
  );
  const [loginParams, setLoginParams] = useState<LoginParamsProps | null>(defaultLoginParams);

  const switchRenderedApp = useCallback(
    (value: PossibleApps) => {
      if (renderedApp !== value) {
        setRenderedApp(value);
      }
    },
    [renderedApp]
  );

  const setReady = useCallback(
    (layout: boolean, clue: boolean, iconifyUrl: string = null) => {
      setAppLayoutReady(layout);
      setClueReady(clue);
      setCustomIconify(iconifyUrl);
    },
    [setAppLayoutReady, setClueReady, setCustomIconify]
  );

  useEffect(() => {
    if (configuration && configuration.ui.apps) {
      setItems(configuration.ui.apps);
    }
  }, [configuration, setItems]);

  useBootstrapQuery({
    switchRenderedApp,
    setConfiguration,
    setLoginParams,
    setUser,
    setReady
  });

  setMomentFRLocale();

  return {
    load: <LoadingPage />,
    locked: <LockedPage />,
    login: loginParams ? (
      <LoginPage
        oAuthProviders={loginParams.oauth_providers}
        allowUserPass={loginParams.allow_userpass_login}
        allowSignup={loginParams.allow_signup}
        allowSAML={loginParams.allow_saml_login}
      />
    ) : (
      <LoadingPage />
    ),
    routes: <AppRouterPanelLayout panelKey={0} />,
    tos: <ToSPage />,
    quota: <QuotaPage />
  }[renderedApp];
};

export const MyApp: React.FC = () => {
  const appRoutes = useAppRoutes();
  const myPreferences: AppPreferenceConfigs = useMyPreferences();
  const myThemes: AppTheme[] = useMyTheme();
  const mySitemap: AppSiteMapConfigs = useMySitemap();
  const myUser: AppUserService<CustomUser> = useMyUser();
  // TODO: add this back in
  // const mySearch: AppSearchService<SearchItem> = useMySearch();

  return (
    <AppRouterProvider>
      <AppNavigationProvider>
        <AppLocationParamProvider routes={appRoutes}>
          <AppPreferenceProvider schema={APP_PREFERENCE_SCHEMA} storageKey={APP_PREFERENCE_STORAGE_KEY}>
            <APIProvider>
              <SafeResultsProvider>
                <QuotaProvider>
                  <AppProvider
                    preferences={myPreferences}
                    themes={myThemes}
                    sitemap={mySitemap}
                    user={myUser}
                    // search={mySearch}
                  >
                    <AppRouterLayout>
                      <MyAppMain />
                    </AppRouterLayout>
                  </AppProvider>
                </QuotaProvider>
              </SafeResultsProvider>
            </APIProvider>
          </AppPreferenceProvider>
        </AppLocationParamProvider>
      </AppNavigationProvider>
    </AppRouterProvider>
  );
};

//*****************************************************************************************
// App Stores
//*****************************************************************************************

const AppStores = memo(({ children }: PropsWithChildren) => (
  <AppConfigStoreProvider data={DEFAULT_APP_CONFIG_STORE}>
    <AppInterfaceStoreProvider data={DEFAULT_APP_INTERFACE_STORE}>
      <AppPreferenceStoreProvider data={DEFAULT_APP_PREFERENCE_STORE}>
        <AppRouterStoreProvider>
          <AppNavigationStoreProvider>
            <AppLocationParamStoreProvider>
              <AppPageKeyStoreProvider>
                <>{children}</>
              </AppPageKeyStoreProvider>
            </AppLocationParamStoreProvider>
          </AppNavigationStoreProvider>
        </AppRouterStoreProvider>
      </AppPreferenceStoreProvider>
    </AppInterfaceStoreProvider>
  </AppConfigStoreProvider>
));

AppStores.displayName = 'AppStores';

//*****************************************************************************************
// App
//*****************************************************************************************

export const App = memo(() => (
  <AppStores>
    <MyApp />
  </AppStores>
));

App.displayName = 'App';

export default App;
