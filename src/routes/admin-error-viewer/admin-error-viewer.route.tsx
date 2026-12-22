import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import PanToolOutlinedIcon from '@mui/icons-material/PanToolOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import { Grid, Typography, useTheme } from '@mui/material';
import useMyAPI from 'core/api/hooks/useMyAPI';
import { createAppRoute } from 'core/router';
import PageContainer from 'core/template/branding/AppPageContainer';
import { useAppUser } from 'core/template/components/app/hooks';
import PageFullWidth from 'core/template/components/pages/PageFullWidth';
import { createSearchParams, SearchParamsProvider, useSearchParams } from 'features/search-params';
import useDrawer from 'layout/drawer/deprecated/useDrawer';
import type { FacetResult, HistogramResult, SearchResult } from 'models/api/search';
import type { CustomUser, IndexDefinition } from 'models/api/user';
import type { Error } from 'models/base/error';
import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { AdminErrorDetailPage } from 'routes/admin-error-detail/admin-error-detail.route';
import ErrorsTable from 'routes/search/components/errors';
import { safeFieldValue } from 'shared/utils/utils';
import { DateTimeRangePicker } from 'ui/DateTime/DateTimeRangePicker';
import { LuceneDateTime, LuceneDateTimeGap } from 'ui/DateTime/LuceneDateTime';
import Histogram from 'ui/Histogram';
import LineGraph from 'ui/LineGraph';
import SearchHeader from 'ui/SearchBar/SearchHeader';
import { DEFAULT_SUGGESTION } from 'ui/SearchBar/search-textfield';

const ERROR_VIEWER_PARAMS = createSearchParams(p => ({
  query: p.string(''),
  offset: p.number(0).min(0).source('transient').ephemeral(),
  rows: p.number(25).locked().source('transient').ephemeral(),
  sort: p.string('created desc').ephemeral(),
  start: p.string('now-4d'),
  end: p.string('now'),
  gap: p.string('4h'),
  filters: p.filters([]),
  track_total_hits: p.number(10000).nullable().ephemeral(),
  mincount: p.number(0).min(0).source('transient').ephemeral(),
  use_archive: p.boolean(false),
  archive_only: p.boolean(false),
  timeout: p.string('').source('transient').ephemeral()
}));

type ErrorViewerParams = typeof ERROR_VIEWER_PARAMS;

const AdminErrorViewerContent = memo(() => {
  const { t, i18n } = useTranslation(['adminErrorViewer']);
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { apiCall } = useMyAPI();
  const { user: currentUser } = useAppUser<CustomUser>();
  const { globalDrawerOpened, setGlobalDrawer, closeGlobalDrawer } = useDrawer();
  const { search, setSearchParams, setSearchObject } = useSearchParams<ErrorViewerParams>();

  const [errorResults, setErrorResults] = useState<SearchResult<Error>>(null);
  const [histogram, setHistogram] = useState<HistogramResult>(null);
  const [types, setTypes] = useState<FacetResult>(null);
  const [names, setNames] = useState<FacetResult>(null);
  const [searching, setSearching] = useState<boolean>(false);
  const [suggestions, setSuggestions] = useState<IndexDefinition>(DEFAULT_SUGGESTION);

  const setErrorKey = useCallback(
    (error_key: string) => navigate(`${location.pathname}${location.search || ''}#${error_key}`),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [location.search]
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

  useEffect(() => {
    if (!search || !currentUser.is_admin) return;

    const body = search.set(o => {
      const start = new LuceneDateTime(o.start, 'start', i18n.language).toLucene();
      const end = new LuceneDateTime(o.end, 'end', i18n.language).toLucene();
      const gap = new LuceneDateTimeGap(o.gap, start, end, 50, '4h', true, i18n.language).toString();

      return {
        ...o,
        query: o.query || '*',
        start,
        end,
        gap,
        filters: [...o.filters, `created:[${start} TO ${end}]`]
      };
    });

    apiCall<SearchResult<Error>>({
      url: `/api/v4/error/list/?${body
        .pick(['query', 'filters', 'offset', 'rows', 'sort', 'track_total_hits'])
        .toString()}`,
      onSuccess: ({ api_response }) => setErrorResults(api_response),
      onEnter: () => setSearching(true),
      onExit: () => setSearching(false)
    });

    apiCall<HistogramResult>({
      url: '/api/v4/search/histogram/error/created/',
      method: 'POST',
      body: body
        .pick(['query', 'mincount', 'filters', 'timeout', 'use_archive', 'archive_only', 'start', 'end', 'gap'])
        .toObject(),
      onSuccess: ({ api_response }) => setHistogram(api_response)
    });

    apiCall<FacetResult>({
      url: '/api/v4/search/facet/error/response.service_name/',
      method: 'POST',
      body: body
        .pick(['query', 'mincount', 'filters', 'timeout', 'use_archive', 'archive_only'])
        .set(s => {
          s.mincount = 1;
          return s;
        })
        .toObject(),
      onSuccess: ({ api_response }) =>
        setNames(
          Object.fromEntries(
            Object.keys(api_response)
              .sort((a, b) => api_response[b] - api_response[a])
              .map(k => [k, api_response[k]])
          )
        )
    });

    apiCall<FacetResult>({
      url: '/api/v4/search/facet/error/type/',
      method: 'POST',
      body: body
        .pick(['query', 'mincount', 'filters', 'timeout', 'use_archive', 'archive_only'])
        .set(s => {
          s.mincount = 1;
          return s;
        })
        .toObject(),
      onSuccess: ({ api_response }) =>
        setTypes(
          Object.fromEntries(
            Object.keys(api_response)
              .sort((a, b) => api_response[b] - api_response[a])
              .map(k => [k, api_response[k]])
          )
        )
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.is_admin, search]);

  useEffect(() => {
    apiCall<IndexDefinition>({
      url: '/api/v4/search/fields/error/',
      onSuccess: ({ api_response }) => setSuggestions({ ...api_response, ...DEFAULT_SUGGESTION })
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!location.hash || globalDrawerOpened || !errorResults) return;
    void navigate(`${location.pathname}${location.search || ''}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalDrawerOpened]);

  useEffect(() => {
    if (location.hash) setGlobalDrawer(<AdminErrorDetailPage error_key={location.hash.substr(1)} />);
    else closeGlobalDrawer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash]);

  return currentUser.is_admin ? (
    <PageFullWidth margin={4}>
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: theme.spacing(2),
          paddingBottom: theme.spacing(2)
        }}
      >
        <Typography variant="h4" sx={{ flex: 1 }}>
          {t('title')}
        </Typography>

        <DateTimeRangePicker
          value={{ start: search.get('start'), end: search.get('end'), gap: search.get('gap') }}
          disabled={searching}
          hasGap
          onChange={(e, { start, end, gap }) => setSearchObject(o => ({ ...o, offset: 0, start, end, gap }))}
        />
      </div>

      <PageContainer isSticky>
        <div style={{ paddingTop: theme.spacing(1) }}>
          <SearchHeader
            params={search.toParams()}
            loading={searching}
            results={errorResults}
            resultLabel={
              search.get('query')
                ? t(`filtered${errorResults?.total === 1 ? '' : 's'}`)
                : t(`total${errorResults?.total === 1 ? '' : 's'}`)
            }
            onChange={v => setSearchParams(v)}
            searchInputProps={{ placeholder: t('filter'), options: suggestions }}
            actionProps={[
              {
                tooltip: {
                  title: search.has('filters', 'type:(EXCEPTION OR UNKNOWN)')
                    ? t('filter.exception.remove')
                    : t('filter.exception.add')
                },
                icon: { children: <ReportProblemOutlinedIcon /> },
                button: {
                  color: search.has('filters', 'type:(EXCEPTION OR UNKNOWN)') ? 'primary' : 'default',
                  onClick: () => handleToggleFilter('type:(EXCEPTION OR UNKNOWN)')
                }
              },
              {
                tooltip: {
                  title: search.has('filters', 'type:(SERVICE* OR TASK*)')
                    ? t('filter.canceled.remove')
                    : t('filter.canceled.add')
                },
                icon: { children: <CancelOutlinedIcon /> },
                button: {
                  color: search.has('filters', 'type:(SERVICE* OR TASK*)') ? 'primary' : 'default',
                  onClick: () => handleToggleFilter('type:(SERVICE* OR TASK*)')
                }
              },
              {
                tooltip: {
                  title: search.has('filters', 'type:MAX*') ? t('filter.maxed.remove') : t('filter.maxed.add')
                },
                icon: { children: <PanToolOutlinedIcon /> },
                button: {
                  color: search.has('filters', 'type:MAX*') ? 'primary' : 'default',
                  onClick: () => handleToggleFilter('type:MAX*')
                }
              }
            ]}
          />
        </div>
      </PageContainer>

      {errorResults !== null && errorResults.total !== 0 && (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Histogram
              dataset={histogram}
              height="200px"
              title={t('graph.histogram.title')}
              datatype={t('graph.datatype')}
              isDate
              verticalLine
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <LineGraph
              dataset={names}
              height="200px"
              title={t('graph.name.title')}
              datatype={t('graph.datatype')}
              onClick={(evt, element) => {
                if (!searching && element.length > 0) {
                  const filter = `response.service_name:${Object.keys(names)[element[0].index]}`;
                  setSearchObject(o => ({ ...o, offset: 0, filters: [...o.filters, filter] }));
                }
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <LineGraph
              dataset={types}
              height="200px"
              title={t('graph.type.title')}
              datatype={t('graph.datatype')}
              onClick={(evt, element) => {
                if (!searching && element.length > 0) {
                  const filter = `type:${safeFieldValue(Object.keys(types)[element[0].index])}`;
                  setSearchObject(o => ({ ...o, offset: 0, filters: [...o.filters, filter] }));
                }
              }}
            />
          </Grid>
        </Grid>
      )}

      <div style={{ paddingTop: theme.spacing(2), paddingLeft: theme.spacing(0.5), paddingRight: theme.spacing(0.5) }}>
        <ErrorsTable errorResults={errorResults} setErrorKey={setErrorKey} />
      </div>
    </PageFullWidth>
  ) : (
    <Navigate to="/forbidden" replace />
  );
});

AdminErrorViewerContent.displayName = 'AdminErrorViewerContent';

export const AdminErrorViewerPage = memo(() => (
  <SearchParamsProvider params={ERROR_VIEWER_PARAMS}>
    <AdminErrorViewerContent />
  </SearchParamsProvider>
));

AdminErrorViewerPage.displayName = 'AdminErrorViewerPage';

export const AdminErrorViewerRoute = createAppRoute({
  component: AdminErrorViewerPage,

  path: '/admin/errors',
  search: s => ({
    query: s.string(''),
    offset: s.number(0).min(0).source('transient').ephemeral(),
    rows: s.number(25).locked().source('transient').ephemeral(),
    sort: s.string('created desc').ephemeral(),
    start: s.string('now-4d'),
    end: s.string('now'),
    gap: s.string('4h'),
    filters: s.filters([]),
    track_total_hits: s.number(10000).nullable().ephemeral(),
    mincount: s.number(0).min(0).source('transient').ephemeral(),
    use_archive: s.boolean(false),
    archive_only: s.boolean(false),
    timeout: s.string('').source('transient').ephemeral()
  }),

  ancestor: '/admin',
  shortname: () => ['app_route.admin_error_viewer.shortname', { ns: 'adminErrorViewer' }],
  fullname: () => ['app_route.admin_error_viewer.fullname', { ns: 'adminErrorViewer' }],
  shorticon: () => <ErrorOutlineOutlinedIcon />,
  fullicon: () => <ErrorOutlineOutlinedIcon />,

  forbidden: (_location, config) => !config.user.is_admin
});
