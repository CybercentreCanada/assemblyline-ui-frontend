// TODO: change syntax to "import type {theme}" to avoid potential problems like type-only imports being incorrectly bundled.
import { ClueDatabaseContext, ClueProvider, useClue } from '@cccsaurora/clue-ui';
import { DEFAULT_APP_CONFIG_STORE } from 'app/core.config';
import { DEFAULT_APP_INTERFACE_STORE } from 'app/core.interface';
import { APP_PREFERENCE_SCHEMA, APP_PREFERENCE_STORAGE_KEY, DEFAULT_APP_PREFERENCE_STORE } from 'app/core.preference';
import { useAppRoutes } from 'app/core.routes';
import Routes from 'app/routes';
import useMyPreferences from 'app/useMyPreferences';
import useMySitemap from 'app/useMySitemap';
import { APIProvider } from 'core/api/api.providers';
import { useBootstrapQuery } from 'core/api/hooks/useBootstrapQuery';
import type { LoginParamsProps } from 'core/api/hooks/useMyAPI';
import { AppConfigStoreProvider } from 'core/config';
import useALContext from 'core/config/useALContext';
import { AppErrorProvider } from 'core/error';
import { AppInterfaceStoreProvider } from 'core/interface';
import { AppPreferenceProvider, AppPreferenceStoreProvider } from 'core/preference';
import {
  AppLocationParamProvider,
  AppLocationParamStoreProvider,
  AppNavigationStoreProvider,
  AppPageKeyStoreProvider,
  AppRouterStoreProvider
} from 'core/router';
import type { AppPreferenceConfigs, AppSiteMapConfigs, AppTheme } from 'core/template/components/app/AppConfigs';
import { AppDrawerContainer } from 'core/template/components/app/AppDrawerContainer';
import AppProvider from 'core/template/components/app/AppProvider';
import type { AppUserService } from 'core/template/components/app/AppUserService';
import { useAppLayout } from 'core/template/components/app/hooks';
import { useAppSwitcher } from 'core/template/components/app/hooks/useAppSwitcher';
import AppBarProvider from 'core/template/components/app/providers/AppBarProvider';
import AppBreadcrumbsProvider from 'core/template/components/app/providers/AppBreadcrumbsProvider';
import { AppDrawerProvider } from 'core/template/components/app/providers/AppDrawerProvider';
import { AppLayoutContent, AppLayoutProvider } from 'core/template/components/app/providers/AppLayoutProvider';
import AppLeftNavProvider from 'core/template/components/app/providers/AppLeftNavProvider';
import AppSnackbarProvider from 'core/template/components/app/providers/AppSnackbarProvider';
import AppUserProvider from 'core/template/components/app/providers/AppUserProvider';
import useMyTheme from 'core/template/useMyTheme';
import AssistantProvider from 'layout/assistant/assistant.providers';
import useMyUser from 'layout/auth/auth.hooks';
import { LoadingPage } from 'layout/auth/loading/loading.route';
import { LockedPage } from 'layout/auth/locked/locked.route';
import { LoginPage } from 'layout/auth/log-in/log-in.route';
import { QuotaPage } from 'layout/auth/quota/quota.route';
import { ToSPage } from 'layout/auth/terms-of-service/terms-of-service.route';
import CarouselProvider from 'layout/carousel/carousel.providers';
import DrawerProvider from 'layout/drawer/deprecated/DrawerProvider';
import { ExternalLookupProvider } from 'layout/external-lookup/external-lookup.providers';
import HighlightProvider from 'layout/highlighter/highlighter.providers';
import QuotaProvider from 'layout/quota/quota.providers';
import SafeResultsProvider from 'layout/safe-results/safe-results.providers';
import type { CustomUser, WhoAmIProps } from 'models/api/user';
import type { PropsWithChildren } from 'react';
import { memo, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter } from 'react-router-dom';
import setMomentFRLocale from 'shared/utils/moment-fr-locale';
import { getProvider, getSAMLData } from 'shared/utils/utils';
import JSONEditor from 'ui/JSONEditor';

//*****************************************************************************************
// App Main
//*****************************************************************************************

type PossibleApps = 'load' | 'locked' | 'login' | 'routes' | 'tos' | 'quota';

const MyAppMain = memo(() => {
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
    routes: <Routes />,
    tos: <ToSPage />,
    quota: <QuotaPage />
  }[renderedApp];
});

//*****************************************************************************************
// App Layouts
//*****************************************************************************************

const AppLayouts = memo(({ children }: PropsWithChildren) => (
  <AssistantProvider>
    <CarouselProvider>
      <DrawerProvider>
        <AppDrawerContainer>
          <AppLayoutContent>{children}</AppLayoutContent>
        </AppDrawerContainer>
      </DrawerProvider>
    </CarouselProvider>
  </AssistantProvider>
));

AppLayouts.displayName = 'AppLayouts';

//*****************************************************************************************
// App Providers
//*****************************************************************************************

export type CluePublicConfig = {
  chunk_size?: number;
  debug_logging?: boolean;
  default_timeout?: number;
  iconify_url?: string;
  max_request_count?: number;
};

export const AppProviders = memo(({ children }: PropsWithChildren) => {
  const appRoutes = useAppRoutes();
  const myPreferences: AppPreferenceConfigs = useMyPreferences();
  const myThemes: AppTheme[] = useMyTheme();
  const mySitemap: AppSiteMapConfigs = useMySitemap();
  const myUser: AppUserService<CustomUser> = useMyUser();
  // TODO: add this back in
  // const mySearch: AppSearchService<SearchItem> = useMySearch();

  const i18next = useTranslation('clue');
  const database = useContext(ClueDatabaseContext);

  const clueConfig = useMemo<CluePublicConfig>(
    () => (myUser as unknown as WhoAmIProps)?.configuration?.ui?.api_proxies?.clue as CluePublicConfig,
    [myUser]
  );

  return (
    <BrowserRouter basename="/">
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
                <AppErrorProvider>
                  <AppUserProvider service={myUser}>
                    <AppSnackbarProvider>
                      <ClueProvider
                        baseURL={location.origin + '/api/v4/proxy/clue'}
                        chunkSize={clueConfig?.chunk_size || 200}
                        database={database}
                        debugLogging={clueConfig?.debug_logging || false}
                        defaultTimeout={clueConfig?.default_timeout || 60}
                        i18next={i18next}
                        maxRequestCount={clueConfig?.max_request_count || 3}
                        ReactJson={JSONEditor}
                        {...(clueConfig?.iconify_url
                          ? {
                              customIconify: clueConfig?.iconify_url,
                              publicIconify: false
                            }
                          : {
                              publicIconify: true
                            })}
                      >
                        <HighlightProvider>
                          <ExternalLookupProvider>
                            <AppLayoutProvider>
                              <AppDrawerProvider>
                                <AppBarProvider>
                                  <AppBreadcrumbsProvider>
                                    <AppLeftNavProvider>
                                      <AppLocationParamProvider routes={appRoutes}>{children}</AppLocationParamProvider>
                                    </AppLeftNavProvider>
                                  </AppBreadcrumbsProvider>
                                </AppBarProvider>
                              </AppDrawerProvider>
                            </AppLayoutProvider>
                          </ExternalLookupProvider>
                        </HighlightProvider>
                      </ClueProvider>
                    </AppSnackbarProvider>
                  </AppUserProvider>
                </AppErrorProvider>
              </AppProvider>
            </QuotaProvider>
          </SafeResultsProvider>
        </APIProvider>
      </AppPreferenceProvider>
    </BrowserRouter>
  );
});

AppProviders.displayName = 'AppProviders';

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
    <AppProviders>
      <AppLayouts>
        <MyAppMain />
      </AppLayouts>
    </AppProviders>
  </AppStores>
));

App.displayName = 'App';

export default App;
