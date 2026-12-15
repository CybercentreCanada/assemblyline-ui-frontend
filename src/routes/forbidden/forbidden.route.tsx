import BlockIcon from '@mui/icons-material/Block';
import { createAppRoute } from 'core/router';
import { memo } from 'react';
import { ForbiddenPage } from 'routes/forbidden/forbidden.page';

//*****************************************************************************************
// Forbidden Route
//*****************************************************************************************

export const ForbiddenRoute = createAppRoute({
  component: ForbiddenPage,

  path: '/forbidden',

  shortname: () => ['app_route.forbidden.shortname', { ns: 'error403' }],
  fullname: () => ['app_route.forbidden.fullname', { ns: 'error403' }],
  shorticon: () => <BlockIcon />,
  fullicon: () => <BlockIcon />
});

//*****************************************************************************************
// Disabled Route
//*****************************************************************************************

export const DisabledRoute = createAppRoute({
  component: memo(() => <ForbiddenPage disabled />),

  path: '/disabled',

  shortname: () => ['app_route.disabled.shortname', { ns: 'error403' }],
  fullname: () => ['app_route.disabled.fullname', { ns: 'error403' }],
  shorticon: () => <BlockIcon />,
  fullicon: () => <BlockIcon />
});
