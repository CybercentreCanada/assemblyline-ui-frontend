import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import useALContext from 'core/config/useALContext';
import { createAppRoute } from 'core/router';
import { useAppConfigs } from 'core/template/components/app/hooks';
import PageCenter from 'core/template/components/pages/PageCenter';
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
    <PageCenter margin={4} width="100%">
      <LinkGrid items={items} />
    </PageCenter>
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
