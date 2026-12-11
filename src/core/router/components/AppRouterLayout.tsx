import {
  AppPageKeyProvider,
  AppRouteLayout,
  findAppRouteFromKey,
  findNodeFromKey,
  getRouteParamFromKey,
  useAppLocationParamStore,
  useAppRouterStore
} from 'core/router';
import { InPortal } from 'features/portal';
import type { PropsWithChildren } from 'react';
import { memo } from 'react';

//*****************************************************************************************
// App Router Page
//*****************************************************************************************

export type AppRouterPageLayoutProps = {
  /** Key identifying this node in the router store. */
  pageKey: string;
};

export const AppRouterPageLayout = memo(({ pageKey }: AppRouterPageLayoutProps) => {
  const element = useAppLocationParamStore(s => findAppRouteFromKey(s, pageKey)?.element);

  const routeKey = useAppLocationParamStore(s => {
    const location = getRouteParamFromKey(s, pageKey);
    return JSON.stringify([location.route, location.path]);
  });

  return !pageKey || !element ? null : (
    <AppPageKeyProvider pageKey={pageKey}>
      <AppRouteLayout key={routeKey} pageKey={pageKey}>
        {/* <Activity mode={visible ? 'visible' : 'hidden'}> */}
        {element}
        {/* </Activity> */}
      </AppRouteLayout>
    </AppPageKeyProvider>
  );
});

AppRouterPageLayout.displayName = 'AppRouterPageLayout';

//*****************************************************************************************
// App Router Node
//*****************************************************************************************

export type AppRouterNodeLayoutProps = {
  /** Key identifying this node in the router store. */
  nodeKey: string;
};

export const AppRouterNodeLayout = memo(({ nodeKey }: AppRouterNodeLayoutProps) => {
  const node = useAppRouterStore(s => findNodeFromKey(s, nodeKey));

  return !node.pageKey ? null : (
    <InPortal node={node.portal}>
      <AppRouterPageLayout pageKey={node.pageKey} />
    </InPortal>
  );
});

AppRouterNodeLayout.displayName = 'AppRouterNodeLayout';

//*****************************************************************************************
// App Router Layout
//*****************************************************************************************

export const AppRouterLayout = memo(({ children }: PropsWithChildren) => {
  const nodeKeys = useAppRouterStore(s => Object.keys(s?.nodes || {}));

  return (
    <>
      {children}
      <div style={{ display: 'none' }}>
        {nodeKeys.map(nodeKey => (
          <AppRouterNodeLayout key={nodeKey} nodeKey={nodeKey} />
        ))}
      </div>
    </>
  );
});

AppRouterLayout.displayName = 'AppRouterLayout';
