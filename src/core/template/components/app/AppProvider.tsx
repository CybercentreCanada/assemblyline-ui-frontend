import i18n from 'app/core.i18n';
import type {
  AppOverrideConfigs,
  AppPreferenceConfigs,
  AppSiteMapConfigs,
  AppTheme,
  AppThemeConfigs
} from 'core/template/components/app/AppConfigs';
import { AppContext } from 'core/template/components/app/AppContexts';
import type { AppSearchService } from 'core/template/components/app/AppSearchService';
import type { AppUser, AppUserService } from 'core/template/components/app/AppUserService';
import { AppStyledEngineProvider } from 'core/template/components/app/providers/AppStyledEngineProvider';
import { AppThemesContext, AppThemesProvider } from 'core/template/components/app/providers/AppThemesProvider';
import type { PropsWithChildren } from 'react';
import { useCallback, useContext, useMemo } from 'react';

export type AppProviderProps<U extends AppUser> = PropsWithChildren<{
  overrides?: AppOverrideConfigs;
  preferences?: AppPreferenceConfigs;
  search?: AppSearchService;
  sitemap?: AppSiteMapConfigs;
  theme?: AppThemeConfigs;
  themes?: AppTheme[];
  user?: AppUserService<U>;
}>;

export const AppProviderInner = <U extends AppUser>({
  children,
  overrides,
  preferences,
  search,
  sitemap,
  user
}: Omit<AppProviderProps<U>, 'theme'>) => {
  const {
    autoDetectColorScheme,
    current: theme,
    mode: themeMode,
    setAutoDetectColorScheme,
    setMode,
    toggleAutoDetectColorScheme,
    toggleMode
  } = useContext(overrides?.providers?.themesProvider?.context ?? AppThemesContext);

  // Callback to toggle language.
  const toggleLanguage = useCallback(() => i18n.changeLanguage(i18n.language === 'en' ? 'fr' : 'en'), []);

  // Memoize context value to prevent extraneous renders on components that use it.
  const contextValue = useMemo(() => {
    return {
      autoDetectColorScheme,
      configs: { overrides, preferences, theme, sitemap },
      theme: themeMode,
      setAutoDetectColorScheme,
      setMode,
      toggleAutoDetectColorScheme,
      toggleLanguage,
      toggleTheme: toggleMode
    };
  }, [
    autoDetectColorScheme,
    overrides,
    preferences,
    setAutoDetectColorScheme,
    setMode,
    sitemap,
    theme,
    themeMode,
    toggleAutoDetectColorScheme,
    toggleLanguage,
    toggleMode
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      <AppStyledEngineProvider>{children}</AppStyledEngineProvider>
    </AppContext.Provider>
  );
};

const AppProvider = <U extends AppUser>({
  children,
  overrides,
  preferences,
  search,
  sitemap,
  theme,
  themes,
  user
}: AppProviderProps<U>) => {
  return (
    <AppThemesProvider initTheme={theme} themes={themes} preferences={preferences}>
      <AppProviderInner user={user} search={search} sitemap={sitemap} preferences={preferences} overrides={overrides}>
        {children}
      </AppProviderInner>
    </AppThemesProvider>
  );
};

export default AppProvider;
