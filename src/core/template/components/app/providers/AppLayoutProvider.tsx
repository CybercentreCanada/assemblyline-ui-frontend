import useALContext from 'core/config/useALContext';
import { CssBaseline, styled, useMediaQuery, useTheme } from '@mui/material';
import { type AppLayoutMode } from 'core/template/components/app/AppConfigs';
import { AppStorageKeys } from 'core/template/components/app/AppConstants';
import { AppLayoutContext } from 'core/template/components/app/AppContexts';
import { AppQuickNav } from 'core/template/components/app/AppQuickNav';
import { useAppConfigs, useAppLayout } from 'core/template/components/app/hooks';
import LeftNavDrawer from 'core/template/components/leftnav/LeftNavDrawer';
import AppBar from 'core/template/components/topnav/AppBar';
import useLocalStorageItem from 'core/template/components/utils/hooks/useLocalStorageItem';
import type { PropsWithChildren } from 'react';
import { memo, useCallback, useMemo, useState } from 'react';

const { LS_KEY_LAYOUT_MODE } = AppStorageKeys;

const AppHorizontal = styled('div')({
  '@media print': {
    overflow: 'unset !important'
  },
  height: '100%',
  display: 'flex',
  flexDirection: 'column'
});
AppHorizontal.displayName = 'AppHorizontal';

const AppVertical = styled('div')({
  height: '100%',
  display: 'flex',
  flexDirection: 'row',
  position: 'relative'
});
AppVertical.displayName = 'AppVertical';

const AppVerticalLeft = styled('div')(({ theme }) => ({
  height: '100%',
  [theme.breakpoints.down('md')]: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0
  }
}));
AppVerticalLeft.displayName = 'AppVerticalLeft';

const AppVerticalRight = styled('div')({
  '@media print': {
    overflow: 'unset !important'
  },
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
  flex: 1,
  height: '100%',
  minWidth: 0
});
AppVerticalRight.displayName = 'AppVerticalRight';

//*****************************************************************************************
// App Layout Content
//*****************************************************************************************

export const AppLayoutContent = memo(({ children }: PropsWithChildren) => {
  const muiTheme = useTheme();
  const user = useALContext();
  const { current, ready: layoutReady, showNavs } = useAppLayout();

  const isSM = useMediaQuery(muiTheme.breakpoints.only('sm'));
  const isPrinting = useMediaQuery('print');

  return (
    <>
      <CssBaseline enableColorScheme />
      <AppQuickNav />

      {
        {
          side: (
            <AppVertical>
              <AppVerticalLeft data-app-left-nav-container="true">
                {user.isReady() && layoutReady && showNavs && <LeftNavDrawer />}
              </AppVerticalLeft>
              <AppVerticalRight
                id="app-scrollct"
                style={{ overflow: 'auto', paddingLeft: showNavs && isSM && !isPrinting ? muiTheme.spacing(7) : 0 }}
              >
                <div id="top"></div>
                {user.isReady() && layoutReady && showNavs && <AppBar />}
                {children}
              </AppVerticalRight>
            </AppVertical>
          ),
          top: (
            <AppHorizontal id="app-scrollct" style={{ overflow: 'auto' }}>
              <div id="top"></div>
              {user.isReady() && layoutReady && showNavs && <AppBar />}
              <AppVertical>
                <AppVerticalLeft data-app-left-nav-container="true">
                  {user.isReady() && layoutReady && showNavs && <LeftNavDrawer />}
                </AppVerticalLeft>
                <AppVerticalRight style={{ paddingLeft: showNavs && isSM && !isPrinting ? muiTheme.spacing(7) : 0 }}>
                  {children}
                </AppVerticalRight>
              </AppVertical>
            </AppHorizontal>
          )
        }[current]
      }
    </>
  );
});

AppLayoutContent.displayName = 'AppLayoutContent';

//*****************************************************************************************
// App Layout Provider
//*****************************************************************************************

export const AppLayoutProvider = memo(({ children }: PropsWithChildren) => {
  const { preferences } = useAppConfigs();

  // Layout related states.
  const [current, setCurrent] = useLocalStorageItem<AppLayoutMode>(LS_KEY_LAYOUT_MODE, preferences.defaultLayout);
  const [layoutReady, setLayoutReady] = useState<boolean>(false);
  const [showMenus, setShowMenus] = useState<boolean>(true);
  const [focus, setFocus] = useState<boolean>(false);

  // Callback to toggle between 'side' and 'top' layouts.
  const toggle = useCallback(() => setCurrent(current === 'top' ? 'side' : 'top'), [current, setCurrent]);

  // Callback to hide topnav and leftnav.
  const hideMenus = useCallback(() => setShowMenus(false), []);

  // Callback to indicate whether the app layout is ready to be fully rendered.
  const setReady = useCallback((isReady: boolean) => setLayoutReady(isReady), []);

  // Union between AppLayoutMode + 'zen'.
  const mode = useMemo(() => {
    return focus ? ('focus' as const) : current;
  }, [focus, current]);

  const showNavs = useMemo(() => !focus && showMenus, [focus, showMenus]);

  // Memoize the value of the context provider.
  const context = useMemo(() => {
    return {
      mode,
      ready: layoutReady,
      current: preferences.allowLayoutSelection ? current : preferences.defaultLayout,
      showNavs,
      hideMenus,
      setReady,
      toggle,
      setFocus
    };
  }, [
    current,
    mode,
    preferences.allowLayoutSelection,
    preferences.defaultLayout,
    showNavs,
    hideMenus,
    layoutReady,
    setReady,
    setFocus,
    toggle
  ]);

  return <AppLayoutContext.Provider value={context}>{children}</AppLayoutContext.Provider>;
});

AppLayoutProvider.displayName = 'AppLayoutProvider';
