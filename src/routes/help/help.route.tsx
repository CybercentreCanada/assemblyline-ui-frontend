import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import useALContext from 'core/config/useALContext';
import { createAppRoute } from 'core/router';
import { AppPageCenter } from 'core/template/branding/AppPageCenter';
import { useAppConfigs } from 'core/template/components/app/hooks';
import { memo } from 'react';
import LinkGrid from 'ui/linkgrid';

export const HelpPage = memo(() => {
  const { preferences: layout } = useAppConfigs();
  const { validateProps } = useALContext();
  let items = [];
  for (const item of layout.leftnav.elements) {
    if (item.type === 'group' && item.element.id === 'help') {
      items = item.element['items'].filter(obj => validateProps(obj.userPropValidators));
    }
  }

  return (
    <AppPageCenter>
      <LinkGrid items={items} />
    </AppPageCenter>
  );
});

HelpPage.displayName = 'HelpPage';

export const HelpRoute = createAppRoute({
  component: HelpPage,

  path: '/help',

  shortname: () => ['app_route.help.shortname', { ns: 'helpServices' }],
  fullname: () => ['app_route.help.fullname', { ns: 'helpServices' }],
  shorticon: () => <HelpOutlineOutlinedIcon />,
  fullicon: () => <HelpOutlineOutlinedIcon />
});
