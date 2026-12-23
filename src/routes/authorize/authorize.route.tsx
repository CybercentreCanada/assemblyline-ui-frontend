import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import { Backdrop, Button, Typography, useTheme } from '@mui/material';
import useALContext from 'core/config/useALContext';
import { createAppRoute, useAppSearchSnapshot } from 'core/router';
import { AppPageCardCentered } from 'core/template/branding/AppPageCardCentered';
import useAppBannerVert from 'core/template/components/app/hooks/useAppBannerVert';
import type { Role, Scope } from 'models/base/user';
import { SCOPES } from 'models/base/user';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import getXSRFCookie from 'shared/utils/xsrf';

const VALID_SCOPES: Omit<Scope, 'c'>[] = SCOPES.filter(s => s !== 'c');

export const AuthorizePage = memo(() => {
  const navigate = useNavigate();
  const search = useAppSearchSnapshot<'/authorize'>();
  const { t } = useTranslation(['authorize']);
  const theme = useTheme();
  const banner = useAppBannerVert();
  const { configuration, user: currentUser } = useALContext();

  const params = search.toParams();
  const rUrl = search.get('redirect_url');
  const clientID = search.get('client_id');
  const scope = search.get('scope');
  const rolesP = search.get('roles');
  const server = search.get('server');

  let roles = [];
  if (rolesP) {
    roles = (rolesP.split(',') as Role[]).filter(r => configuration.user.roles.includes(r));
  }

  return (
    <Backdrop open style={{ backgroundColor: theme.palette.background.default, zIndex: 10000 }} transitionDuration={0}>
      <AppPageCardCentered>
        {banner}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'center', justifyContent: 'center' }}>
          {!currentUser.roles.includes('obo_access') ? (
            <>
              <Typography style={{ marginBottom: '3rem' }}>{t('forbidden')}</Typography>
              <Button variant="contained" color="primary" onClick={() => navigate(-1)}>
                {t('button.back')}
              </Button>
            </>
          ) : !rUrl || !clientID || (!scope && !roles) || !server || (scope && VALID_SCOPES.indexOf(scope) === -1) ? (
            <>
              <div style={{ marginBottom: '3rem' }}>{t('invalid')}</div>
              {/** TODO: fix this, so that navigating either navigates back or brings you back to the login page */}
              <Button variant="contained" color="primary" onClick={() => navigate(-1)}>
                {t('button.back')}
              </Button>
            </>
          ) : (
            <>
              <div style={{ marginBottom: '2rem' }}>
                <Typography component="span" variant="h6" color="primary">
                  {server}{' '}
                </Typography>
                <Typography component="span" variant="h6">
                  {t('access')}
                </Typography>
              </div>
              <Typography variant="subtitle2" gutterBottom>
                {t('scope')}
              </Typography>
              {scope && (
                <Typography variant="caption" color="secondary" gutterBottom style={{ marginTop: '1rem' }}>
                  {t(`scope.${scope}`)}
                </Typography>
              )}
              {roles.length > 0 && (
                <>
                  <Typography variant="caption" color="secondary" gutterBottom style={{ marginTop: '1rem' }}>
                    {t(`roles`)}
                  </Typography>
                  {roles.map((role, i) => (
                    <Typography key={i} variant="caption">
                      {t(`role.${role}`)}
                    </Typography>
                  ))}
                </>
              )}
              <Typography
                variant="caption"
                color="textSecondary"
                gutterBottom
                style={{ marginTop: '2rem', textAlign: 'left' }}
              >
                {t('warning')}
              </Typography>
              <div
                style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', marginTop: '3rem' }}
              >
                <Button variant="text" href={`${rUrl}${rUrl.indexOf('?') === -1 ? '?' : '&'}error=cancelled`}>
                  {t('button.cancel')}
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  href={`/api/v4/auth/obo_token/?XSRF_TOKEN=${getXSRFCookie()}&${params.toString()}`}
                >
                  {t('button.allow')}
                </Button>
              </div>
            </>
          )}
        </div>
      </AppPageCardCentered>
    </Backdrop>
  );
});

AuthorizePage.displayName = 'AuthorizePage';

export const AuthorizeRoute = createAppRoute({
  component: AuthorizePage,

  path: '/authorize',
  search: s => ({
    client_id: s.string(null).nullable(),
    redirect_url: s.string(null).nullable(),
    roles: s.string(null).nullable(),
    scope: s.string(null).nullable(),
    server: s.string(null).nullable()
  }),

  shortname: () => ['app_route.authorize.shortname', { ns: 'authorize' }],
  fullname: () => ['app_route.authorize.fullname', { ns: 'authorize' }],
  shorticon: () => <KeyOutlinedIcon />,
  fullicon: () => <KeyOutlinedIcon />
});
