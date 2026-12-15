import { useClue } from '@cccsaurora/clue-ui';
import { useBootstrapQuery } from 'core/api/hooks/useBootstrapQuery';
import type { LoginParamsProps } from 'core/api/hooks/useMyAPI';
import useALContext from 'core/config/useALContext';
import { useAppLayout } from 'core/template/components/app/hooks';
import { useAppSwitcher } from 'core/template/components/app/hooks/useAppSwitcher';
import { LoadingPage } from 'layout/auth/loading/loading.route';
import { LockedPage } from 'layout/auth/locked/locked.route';
import { LoginPage } from 'layout/auth/log-in/log-in.route';
import { QuotaPage } from 'layout/auth/quota/quota.route';
import { ToSPage } from 'layout/auth/terms-of-service/terms-of-service.route';
import type { PropsWithChildren } from 'react';
import { memo, useCallback, useEffect, useState } from 'react';
import setMomentFRLocale from 'shared/utils/moment-fr-locale';
import { getProvider, getSAMLData } from 'shared/utils/utils';

//*****************************************************************************************
// App Auth
//*****************************************************************************************

type PossibleApps = 'load' | 'locked' | 'login' | 'routes' | 'tos' | 'quota';

export const AppAuthLayout = memo(({ children }: PropsWithChildren) => {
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
    routes: children,
    tos: <ToSPage />,
    quota: <QuotaPage />
  }[renderedApp];
});

AppAuthLayout.displayName = 'AppAuthLayout';
