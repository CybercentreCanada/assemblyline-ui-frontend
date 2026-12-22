import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ListOutlinedIcon from '@mui/icons-material/ListOutlined';
import PageviewOutlinedIcon from '@mui/icons-material/PageviewOutlined';
import PanToolOutlinedIcon from '@mui/icons-material/PanToolOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import ViewCarouselOutlinedIcon from '@mui/icons-material/ViewCarouselOutlined';
import { Card, Grid, IconButton, styled, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import useMyAPI from 'core/api/hooks/useMyAPI';
import { createAppRoute } from 'core/router';
import { useAppUser } from 'core/template/components/app/hooks';
import PageCenter from 'core/template/components/pages/PageCenter';
import useClipboard from 'layout/clipboard/clipboard.hooks';
import type { CustomUser } from 'models/api/user';
import type { Error as ErrorModel } from 'models/base/error';
import type { ReactElement } from 'react';
import { memo, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BsClipboard } from 'react-icons/bs';
import { Navigate, useLocation, useParams } from 'react-router';
import { Link } from 'react-router-dom';
import { DEFAULT_TAB, TAB_OPTIONS } from 'routes/file-viewer/file-viewer.route';
import { FileDownloader } from 'ui/buttons/FileDownloader';
import Moment from 'ui/Moment';

const StyledBsClipboard = styled(BsClipboard)(({ theme }) => ({
  marginRight: theme.spacing(1),
  '&:hover': {
    cursor: 'pointer',
    transform: 'scale(1.1)'
  }
}));

interface Error extends ErrorModel {
  key: string;
}

type ParamProps = {
  key?: string;
  type?: string;
  source?: string;
  name?: string;
};

export type AdminErrorDetailPageProps = {
  error_key?: string;
};

export const AdminErrorDetailPage = memo(({ error_key = null }: AdminErrorDetailPageProps) => {
  const { t } = useTranslation(['adminErrorViewer']);
  const theme = useTheme();
  const { copy } = useClipboard();
  const [error, setError] = useState<Error>(null);
  const { apiCall } = useMyAPI();
  const location = useLocation();
  const { key, type, source, name } = useParams<ParamProps>();
  const { user: currentUser } = useAppUser<CustomUser>();
  const downSM = useMediaQuery(theme.breakpoints.down('md'));

  const typeMap = useMemo<Record<Error['type'], ReactElement>>(() => {
    const color =
      error?.severity === 'error'
        ? theme.palette.error.main
        : error?.severity === 'warning'
          ? theme.palette.warning.main
          : theme.palette.action.active;

    return {
      'MAX DEPTH REACHED': <PanToolOutlinedIcon style={{ color }} />,
      'MAX RETRY REACHED': <PanToolOutlinedIcon style={{ color }} />,
      EXCEPTION: <ReportProblemOutlinedIcon style={{ color }} />,
      'TASK PRE-EMPTED': <CancelOutlinedIcon style={{ color }} />,
      'SERVICE DOWN': <CancelOutlinedIcon style={{ color }} />,
      'SERVICE BUSY': <CancelOutlinedIcon style={{ color }} />,
      'MAX FILES REACHED': <PanToolOutlinedIcon style={{ color }} />,
      UNKNOWN: <ReportProblemOutlinedIcon style={{ color }} />
    };
  }, [error?.severity, theme.palette.action.active, theme.palette.error.main, theme.palette.warning.main]);

  const fileViewerPath = useMemo<string>(() => {
    const tab = TAB_OPTIONS.find(option => location.pathname.indexOf(option) >= 0);
    if (!location.pathname.startsWith('/file/viewer') || !tab)
      return `/file/viewer/${error?.sha256}/${DEFAULT_TAB}/${location.search}${location.hash}`;
    else return `/file/viewer/${error?.sha256}/${tab}/${location.search}${location.hash}`;
  }, [error?.sha256, location.hash, location.pathname, location.search]);

  useEffect(() => {
    if ((error_key || key) && currentUser.is_admin) {
      apiCall<Error>({
        url: `/api/v4/error/${encodeURIComponent(error_key || key)}/`,
        onSuccess: api_data => {
          setError({ key: error_key || key, ...api_data.api_response });
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error_key, key]);

  return currentUser.is_admin ? (
    <PageCenter margin={!key && !type && !name && !source ? 2 : 4} width="100%">
      {error && (
        <div
          style={{
            paddingLeft: theme.spacing(downSM ? 0 : 2),
            paddingRight: theme.spacing(downSM ? 0 : 2),
            textAlign: 'left'
          }}
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 8 }}>
              <Typography variant="h5">{error.response.service_name}</Typography>
              <Typography variant="caption">
                {error.response.service_version !== 0 &&
                  error.response.service_version !== '0' &&
                  error.response.service_version}
                {error.response.service_tool_version && ` (${error.response.service_tool_version})`}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <div style={{ display: 'inline-block', textAlign: 'start' }}>
                <Typography component="div" variant="body1">
                  <Moment variant="fromNow">{error.created}</Moment>
                </Typography>
                <Typography component="div" variant="caption">
                  <Moment format="YYYY-MM-DD HH:mm:ss">{error.created}</Moment>
                </Typography>
              </div>
            </Grid>
            <Grid
              size={{ xs: 12, sm: 8 }}
              sx={{ display: 'flex', alignItems: 'center', columnGap: theme.spacing(0.5) }}
            >
              {typeMap?.[error?.type]}
              <span>{t(`type.${error?.type}`)}</span>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }} style={{ alignSelf: 'center' }}>
              <span style={{ verticalAlign: 'middle' }}>{t(`fail.${error.response.status}`)}</span>
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <label>{t('file_info')}</label>
              <div style={{ wordBreak: 'break-all' }}>
                <StyledBsClipboard onClick={() => copy(error.sha256)} />
                {error.sha256}
              </div>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <div style={{ display: 'flex', marginBottom: theme.spacing(1), justifyContent: 'flex-end' }}>
                <Tooltip title={t('related')}>
                  <IconButton
                    component={Link}
                    to={`/search/submission?query=files.sha256:${error.sha256} OR results:${error.sha256}* OR errors:${error.sha256}*`}
                    size="large"
                  >
                    <ViewCarouselOutlinedIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title={t('detail')}>
                  <IconButton component={Link} to={`/file/detail/${error.sha256}`} size="large">
                    <DescriptionOutlinedIcon />
                  </IconButton>
                </Tooltip>
                <FileDownloader
                  link={!error ? null : `/api/v4/file/download/${error.sha256}/`}
                  tooltip={t('download')}
                />
                <Tooltip title={t('file_viewer')}>
                  <IconButton component={Link} to={fileViewerPath} size="large">
                    <PageviewOutlinedIcon />
                  </IconButton>
                </Tooltip>
              </div>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <label>{t('message')}</label>
              <Card variant="outlined">
                <pre
                  style={{
                    paddingLeft: theme.spacing(1),
                    paddingRight: theme.spacing(1),
                    whiteSpace: 'pre-wrap',
                    minHeight: '10rem',
                    wordBreak: 'break-word'
                  }}
                >
                  {error.response.message}
                </pre>
              </Card>
            </Grid>

            {error.response.service_debug_info && (
              <Grid size={{ xs: 12 }}>
                <label>{t('debug_info')}</label>
                <Card variant="outlined">
                  <pre
                    style={{
                      paddingLeft: theme.spacing(1),
                      paddingRight: theme.spacing(1),
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    {error.response.service_debug_info}
                  </pre>
                </Card>
              </Grid>
            )}
          </Grid>
        </div>
      )}
    </PageCenter>
  ) : (
    <Navigate to="/forbidden" replace />
  );
});

AdminErrorDetailPage.displayName = 'AdminErrorDetailPage';

export const AdminErrorDetailRoute = createAppRoute({
  component: AdminErrorDetailPage,

  path: '/admin/errors/:id',
  params: s => ({
    id: s.string('')
  }),

  ancestor: '/admin/errors',
  shortname: location => ['app_route.admin_error_detail.shortname', { ns: 'adminErrorViewer', id: location.path.id }],
  fullname: location => ['app_route.admin_error_detail.fullname', { ns: 'adminErrorViewer', id: location.path.id }],
  shorticon: () => <ListOutlinedIcon />,
  fullicon: () => <ListOutlinedIcon />,

  forbidden: (_location, config) => !config.user.is_admin
});
