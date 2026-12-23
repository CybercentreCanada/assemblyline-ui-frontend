import { DEFAULT_APP_PREFERENCE_STORE } from 'app/core.preference';
import { AppPreferenceStoreProvider } from 'core/preference';
import {
  AppLocationParamStoreProvider,
  AppNavigationStoreProvider,
  AppPageKeyStoreProvider,
  AppRouterStoreProvider,
  getDefaultNavigationStore,
  getDefaultRouterStore,
  getPageFromInput,
  useAppNavigate,
  useAppNavigationStore
} from 'core/router';
import { makeSimpleRoute, makeStore } from 'core/router/tests/test-defaults';
import type { PropsWithChildren } from 'react';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

const makeWrapper = (pageHrefs: string[]) => {
  const routes = pageHrefs.map(href => makeSimpleRoute({ path: href as never }));
  const locationStore = makeStore(routes);
  const pages = Object.fromEntries(
    pageHrefs.map((href, index) => [`page-${index}`, getPageFromInput(locationStore, href as never)])
  );
  const routerStore = {
    ...getDefaultRouterStore(),
    panels: pageHrefs.map((_, index) => ({ pageKey: `page-${index}` })),
    pages
  };

  return ({ children }: PropsWithChildren) => (
    <AppPreferenceStoreProvider data={DEFAULT_APP_PREFERENCE_STORE}>
      <AppRouterStoreProvider data={routerStore}>
        <AppNavigationStoreProvider data={getDefaultNavigationStore()}>
          <AppLocationParamStoreProvider data={locationStore}>
            <AppPageKeyStoreProvider data={{ pageKey: 'page-0' }}>{children}</AppPageKeyStoreProvider>
          </AppLocationParamStoreProvider>
        </AppNavigationStoreProvider>
      </AppRouterStoreProvider>
    </AppPreferenceStoreProvider>
  );
};

describe('useAppNavigate closePanel', () => {
  it('removes a secondary panel whose route matches the fallback', () => {
    const { result } = renderHook(
      () => ({
        navigate: useAppNavigate<'/submit'>(),
        panels: useAppNavigationStore(state => state.panels)
      }),
      { wrapper: makeWrapper(['/submit', '/submit']) }
    );

    act(() => {
      result.current.navigate.at(1).closePanel({ route: '/submit' });
    });

    expect(result.current.panels).toEqual([{ pageKey: 'page-0' }]);
  });

  it('moves a default primary panel left when another panel remains', () => {
    const { result } = renderHook(
      () => ({
        navigate: useAppNavigate<'/submit'>(),
        panels: useAppNavigationStore(state => state.panels)
      }),
      { wrapper: makeWrapper(['/submit', '/other']) }
    );

    act(() => {
      result.current.navigate.at(0).closePanel({ route: '/submit' });
    });

    expect(result.current.panels).toEqual([{ pageKey: 'page-1' }]);
  });

  it('adds the fallback page after removing the last panel', () => {
    const { result } = renderHook(
      () => ({
        navigate: useAppNavigate<'/submit'>(),
        navigation: useAppNavigationStore(state => state)
      }),
      { wrapper: makeWrapper(['/submit']) }
    );

    act(() => {
      result.current.navigate.at(0).closePanel({ route: '/submit' });
    });

    expect(result.current.navigation.panels).toHaveLength(1);
    expect(result.current.navigation.pages[result.current.navigation.panels[0].pageKey]?.href).toBe('/submit');
  });
});
