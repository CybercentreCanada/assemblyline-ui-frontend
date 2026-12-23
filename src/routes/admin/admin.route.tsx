import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import useALContext from 'core/config/useALContext';
import { AppNavigate, createAppRoute } from 'core/router';
import { AppPageCenter } from 'core/template/branding/AppPageCenter';
import { useAppConfigs } from 'core/template/components/app/hooks';
import { memo } from 'react';
import LinkGrid from 'ui/linkgrid';

export const AdminPage = memo(() => {
  const { preferences: layout } = useAppConfigs();
  const { user: currentUser, validateProps } = useALContext();
  const items = [];
  for (const item of layout.leftnav.elements) {
    if (item.type === 'group' && item.element.id === 'adminmenu') {
      for (const i of item.element['items']) {
        if (validateProps(i.userPropValidators)) {
          items.push(i);
        }
      }
    }
  }

  return currentUser.is_admin || items.length !== 0 ? (
    <AppPageCenter>
      <LinkGrid items={layout.topnav.adminMenu.length !== 0 ? layout.topnav.adminMenu : items} />
    </AppPageCenter>
  ) : (
    <AppNavigate nav={nav => nav.here<'/forbidden'>({ replace: true }).update({ route: '/forbidden' })} />
  );
});

AdminPage.displayName = 'AdminPage';

export const AdminRoute = createAppRoute({
  component: AdminPage,

  path: '/admin',

  shortname: () => ['app_route.admin.shortname', { ns: 'adminActions' }],
  fullname: () => ['app_route.admin.fullname', { ns: 'adminActions' }],
  shorticon: () => <BusinessOutlinedIcon />,
  fullicon: () => <BusinessOutlinedIcon />,

  forbidden: (_location, config) => !config.user.is_admin
});
