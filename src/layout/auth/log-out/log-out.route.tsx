import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { CircularProgress, Typography, useTheme } from '@mui/material';
import useMyAPI from 'core/api/hooks/useMyAPI';
import { createAppRoute } from 'core/router';
import { AppPageCardCentered } from 'core/template/branding/AppPageCardCentered';
import { useAppLayout } from 'core/template/components/app/hooks';
import useAppBannerVert from 'core/template/components/app/hooks/useAppBannerVert';
import { memo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export const LogoutPage = memo(() => {
  const { t } = useTranslation(['logout']);
  const theme = useTheme();
  const { apiCall } = useMyAPI();
  const { hideMenus } = useAppLayout();
  const banner = useAppBannerVert();

  useEffect(() => {
    hideMenus();

    apiCall({
      url: '/api/v4/auth/logout/',
      onSuccess: () => {
        setTimeout(() => {
          window.location.replace('/');
        }, 500);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppPageCardCentered>
      <div style={{ textAlign: 'center' }}>
        {banner}
        <div style={{ marginBottom: theme.spacing(3) }}>
          <Typography>{t('title')}</Typography>
        </div>
        <CircularProgress size={24} />
      </div>
    </AppPageCardCentered>
  );
});

LogoutPage.displayName = 'LogoutPage';

export const LogoutRoute = createAppRoute({
  component: LogoutPage,

  path: '/logout',

  shortname: () => ['app_route.log_out.shortname', { ns: 'logout' }],
  fullname: () => ['app_route.log_out.fullname', { ns: 'logout' }],
  shorticon: () => <LogoutOutlinedIcon />,
  fullicon: () => <LogoutOutlinedIcon />
});
