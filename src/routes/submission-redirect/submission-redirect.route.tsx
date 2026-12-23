import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import useALContext from 'core/config/useALContext';
import { AppNavigate, createAppRoute } from 'core/router';
import { memo } from 'react';

export const SubmissionRedirectPage = memo(() => {
  const { settings } = useALContext();

  return settings.submission_view === 'details' ? (
    <AppNavigate<'/submission/:id'>
      nav={nav =>
        nav
          .here<'/submission/detail/:id'>({ replace: true })
          .update(s => ({ route: '/submission/detail/:id', path: { id: s.path.id } }))
      }
    />
  ) : (
    <AppNavigate<'/submission/:id'>
      nav={nav =>
        nav
          .here<'/submission/report/:id'>({ replace: true })
          .update(s => ({ route: '/submission/report/:id', path: { id: s.path.id } }))
      }
    />
  );
});

SubmissionRedirectPage.displayName = 'SubmissionRedirectPage';

export const SubmissionRedirectRoute = createAppRoute({
  component: SubmissionRedirectPage,

  path: '/submission/:id',
  params: s => ({
    id: s.string('')
  }),

  ancestor: '/submissions',
  shortname: location => ['app_route.submission_redirect.shortname', { ns: 'submissionDetail', id: location.path.id }],
  fullname: location => ['app_route.submission_redirect.fullname', { ns: 'submissionDetail', id: location.path.id }],
  shorticon: () => <ListAltOutlinedIcon />,
  fullicon: () => <ListAltOutlinedIcon />,

  forbidden: (_location, config) => !config.user.roles.includes('submission_view')
});
