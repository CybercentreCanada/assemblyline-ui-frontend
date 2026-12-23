import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import PersonIcon from '@mui/icons-material/Person';
import { Grid, useTheme } from '@mui/material';
import Typography from '@mui/material/Typography';
import useMyAPI from 'core/api/hooks/useMyAPI';
import useALContext from 'core/config/useALContext';
import { createAppRoute } from 'core/router';
import PageContainer from 'core/template/branding/AppPageContainer';
import PageFullWidth from 'core/template/components/pages/PageFullWidth';
import { createSearchParams, SearchParamsProvider, useSearchParams } from 'features/search-params';
import useDrawer from 'layout/drawer/deprecated/useDrawer';
import type { SearchResult } from 'models/api/search';
import type { IndexDefinition } from 'models/api/user';
import type { ApiKey } from 'models/base/user';
import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { AdminAPIKeyDetailPage } from 'routes/admin-api-key-detail/admin-api-key-detail.route';
import ApikeysTable from 'routes/search/components/apikeys';
import { safeFieldValue } from 'shared/utils/utils';
import SearchHeader from 'ui/SearchBar/SearchHeader';
import { DEFAULT_SUGGESTION } from 'ui/SearchBar/search-textfield';

const API_KEYS_PARAMS = createSearchParams(p => ({
  query: p.string(''),
  offset: p.number(0).min(0).source('transient').ephemeral(),
  rows: p.number(25).locked().source('transient').ephemeral(),
  sort: p.string(null).ephemeral(),
  filters: p.filters([]),
  track_total_hits: p.number(10000).nullable().ephemeral(),
  refresh: p.boolean(false).source('transient').ephemeral()
}));

export type APIKeysParams = typeof API_KEYS_PARAMS;

const AdminAPIKeysContent = memo(() => {
  const { t } = useTranslation(['adminAPIkeys']);
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { apiCall } = useMyAPI();
  const { globalDrawerOpened, setGlobalDrawer, closeGlobalDrawer } = useDrawer();
  const { user: currentUser } = useALContext();
  const { search, setSearchParams, setSearchObject } = useSearchParams<APIKeysParams>();

  const [apikeySearchResults, setApikeySearchResults] = useState<SearchResult<ApiKey>>(null);
  const [searching, setSearching] = useState<boolean>(false);
  const [suggestions, setSuggestions] = useState<IndexDefinition>(DEFAULT_SUGGESTION);

  const setApikeyID = useCallback(
    (key_id: string) => {
      void navigate(`${location.pathname}${location.search || ''}#${key_id}`);
    },
    [location.pathname, location.search, navigate]
  );

  const handleToggleFilter = useCallback(
    (filter: string) => {
      setSearchObject(o => {
        const filters = o.filters.includes(filter) ? o.filters.filter(f => f !== filter) : [...o.filters, filter];
        return { ...o, offset: 0, filters };
      });
    },
    [setSearchObject]
  );

  const handleReload = useCallback(
    (body: typeof search) => {
      if (!currentUser.is_admin) return;

      const param = body
        .set(o => ({ ...o, query: [o.query || '*', ...o.filters].join(' && ') }))
        .omit(['filters', 'refresh'])
        .toString();

      apiCall<SearchResult<ApiKey>>({
        url: `/api/v4/apikey/list/?${param}`,
        onSuccess: ({ api_response }) => setApikeySearchResults(api_response),
        onEnter: () => setSearching(true),
        onFinalize: () => setSearching(false)
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser.is_admin]
  );

  useEffect(() => {
    if (!search) return;

    handleReload(search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleReload, search.toString()]);

  useEffect(() => {
    if (!location.hash || globalDrawerOpened || !apikeySearchResults) return;
    void navigate(`${location.pathname}${location.search || ''}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalDrawerOpened]);

  useEffect(() => {
    if (!location.hash) closeGlobalDrawer();
    else {
      setGlobalDrawer(
        <AdminAPIKeyDetailPage
          key_id={location.hash.slice(1)}
          onClose={() => navigate(`${location.pathname}${location.search}`)}
        />
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash]);

  useEffect(() => {
    if (!currentUser.is_admin) return;
    apiCall<IndexDefinition>({
      url: '/api/v4/search/fields/apikey/',
      onSuccess: ({ api_response }) => setSuggestions({ ...api_response, ...DEFAULT_SUGGESTION })
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.is_admin]);

  useEffect(() => {
    function reload() {
      setSearchObject(o => ({ ...o, offset: 0, refresh: !o.refresh }));
    }

    window.addEventListener('reloadAPIKeys', reload);
    return () => {
      window.removeEventListener('reloadAPIKeys', reload);
    };
  }, [setSearchObject]);

  return currentUser.is_admin ? (
    <PageFullWidth margin={4}>
      <div style={{ paddingBottom: theme.spacing(2) }}>
        <Grid container alignItems="center">
          <Grid flexGrow={1}>
            <Typography variant="h4">{t('apikeys.title')}</Typography>
          </Grid>
        </Grid>
      </div>

      <PageContainer isSticky>
        <div style={{ paddingTop: theme.spacing(1) }}>
          <SearchHeader
            params={search.toParams()}
            loading={searching}
            results={apikeySearchResults}
            resultLabel={
              search.get('query')
                ? t(`filtered${apikeySearchResults?.total === 1 ? '' : 's'}`)
                : t(`total${apikeySearchResults?.total === 1 ? '' : 's'}`)
            }
            onChange={v => setSearchParams(v)}
            paramDefaults={search.defaults().toObject()}
            searchInputProps={{ placeholder: t('filter'), options: suggestions }}
            actionProps={[
              {
                tooltip: {
                  title: search.has('filters', `uname:${safeFieldValue(currentUser.username)}`)
                    ? t('filter.personal.remove')
                    : t('filter.personal.add')
                },
                icon: { children: <PersonIcon /> },
                button: {
                  color: search.has('filters', `uname:${safeFieldValue(currentUser.username)}`) ? 'primary' : 'default',
                  onClick: () => handleToggleFilter(`uname:${safeFieldValue(currentUser.username)}`)
                }
              }
            ]}
          />
        </div>
      </PageContainer>

      <div style={{ paddingTop: theme.spacing(2), paddingLeft: theme.spacing(0.5), paddingRight: theme.spacing(0.5) }}>
        <ApikeysTable apikeySearchResults={apikeySearchResults} setApikeyID={setApikeyID} />
      </div>
    </PageFullWidth>
  ) : (
    <Navigate to="/forbidden" replace />
  );
});

AdminAPIKeysContent.displayName = 'AdminAPIKeysContent';

export const AdminAPIKeysPage = memo(() => (
  <SearchParamsProvider params={API_KEYS_PARAMS}>
    <AdminAPIKeysContent />
  </SearchParamsProvider>
));

AdminAPIKeysPage.displayName = 'AdminAPIKeysPage';

export const AdminAPIKeysRoute = createAppRoute({
  component: AdminAPIKeysPage,

  path: '/admin/apikeys',
  search: s => ({
    query: s.string(''),
    offset: s.number(0).min(0).ephemeral(),
    rows: s.number(25).locked().ephemeral(),
    sort: s.string(null).ephemeral(),
    filters: s.filters([]),
    track_total_hits: s.number(10000).nullable().ephemeral(),
    refresh: s.boolean(false).ephemeral()
  }),

  ancestor: '/admin',
  shortname: () => ['app_route.admin_api_keys.shortname', { ns: 'adminAPIkeys' }],
  fullname: () => ['app_route.admin_api_keys.fullname', { ns: 'adminAPIkeys' }],
  shorticon: () => <KeyOutlinedIcon />,
  fullicon: () => <KeyOutlinedIcon />,

  forbidden: (_location, config) => !config.user.is_admin
});
