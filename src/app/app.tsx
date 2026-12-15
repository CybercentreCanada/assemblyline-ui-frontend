// TODO: change syntax to "import type {theme}" to avoid potential problems like type-only imports being incorrectly bundled.
import { ClueDatabaseContext, ClueProvider } from '@cccsaurora/clue-ui';
import { DEFAULT_APP_CONFIG_STORE } from 'app/core.config';
import { DEFAULT_APP_INTERFACE_STORE } from 'app/core.interface';
import { APP_PREFERENCE_SCHEMA, APP_PREFERENCE_STORAGE_KEY, DEFAULT_APP_PREFERENCE_STORE } from 'app/core.preference';
import { useAppRoutes } from 'app/core.routes';
import Routes from 'app/routes';
import useMyPreferences from 'app/useMyPreferences';
import useMySitemap from 'app/useMySitemap';
import { APIProvider } from 'core/api/api.providers';
import { AppConfigStoreProvider } from 'core/config';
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
import { AppAuthLayout } from 'layout/auth/auth.providers';
import CarouselProvider from 'layout/carousel/carousel.providers';
import DrawerProvider from 'layout/drawer/deprecated/DrawerProvider';
import { ExternalLookupProvider } from 'layout/external-lookup/external-lookup.providers';
import HighlightProvider from 'layout/highlighter/highlighter.providers';
import QuotaProvider from 'layout/quota/quota.providers';
import SafeResultsProvider from 'layout/safe-results/safe-results.providers';
import type { CustomUser, WhoAmIProps } from 'models/api/user';
import type { PropsWithChildren } from 'react';
import { memo, useContext, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter } from 'react-router-dom';
import JSONEditor from 'ui/JSONEditor';

//*****************************************************************************************
// App Layouts
//*****************************************************************************************

const AppLayouts = memo(({ children }: PropsWithChildren) => (
  <AppAuthLayout>
    <AssistantProvider>
      <CarouselProvider>
        <DrawerProvider>
          <AppDrawerContainer>
            <AppLayoutContent>{children}</AppLayoutContent>
          </AppDrawerContainer>
        </DrawerProvider>
      </CarouselProvider>
    </AssistantProvider>
  </AppAuthLayout>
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
        <Routes />
      </AppLayouts>
    </AppProviders>
  </AppStores>
));

App.displayName = 'App';

export default App;
