import SettingsApplicationsOutlinedIcon from '@mui/icons-material/SettingsApplicationsOutlined';
import { Grid, Typography, useTheme } from '@mui/material';
import Skeleton from '@mui/material/Skeleton';
import useMyAPI from 'core/api/hooks/useMyAPI';
import useALContext from 'core/config/useALContext';
import { createAppRoute } from 'core/router';
import PageFullWidth from 'core/template/components/pages/PageFullWidth';
import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CustomChip from 'ui/CustomChip';
import { PageHeader } from 'ui/layouts/PageHeader';

export const HelpConfigurationPage = memo(() => {
  const { apiCall } = useMyAPI();
  const [configuration, setConfiguration] = useState(null);
  const [constants, setConstants] = useState(null);
  const { configuration: systemConfiguration } = useALContext();
  const { t } = useTranslation(['helpConfiguration']);
  const theme = useTheme();
  const sp1 = theme.spacing(1);
  const sp2 = theme.spacing(2);
  const coreVersion = systemConfiguration.system.version;

  function isArrayOfArray(val) {
    if (Array.isArray(val)) {
      if (Array.isArray(val[0])) {
        return true;
      }
    }
    return false;
  }

  useEffect(() => {
    // Load all services on start
    apiCall({
      url: '/api/v4/help/constants/',
      onSuccess: api_data => {
        setConstants(api_data.api_response);
      }
    });
    apiCall({
      url: '/api/v4/help/configuration/',
      onSuccess: api_data => {
        setConfiguration(api_data.api_response);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PageFullWidth margin={4}>
      <div style={{ textAlign: 'left' }}>
        <PageHeader
          primary={t('title')}
          {...(coreVersion && { secondary: `${t('core_version')}: ${coreVersion}` })}
          slotProps={{
            root: { style: { marginBottom: theme.spacing(4) } },
            actions: { spacing: 1 }
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant="h6" gutterBottom>
            {t('tags')}
          </Typography>
          <Typography variant="body2" gutterBottom>
            {t('tags.desc')}
          </Typography>
          <Typography variant="body2" gutterBottom>
            {t('tags.desc_list')}
          </Typography>
          <div style={{ paddingTop: sp1, paddingBottom: sp2, display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
            {constants
              ? constants.tag_types.map((tag, id) => (
                  <CustomChip type="rounded" size="tiny" key={id} label={tag} style={{ padding: '5px' }} />
                ))
              : [...Array(192)].map((_, i) => (
                  <Skeleton key={i} style={{ height: '2rem', width: '8rem', marginRight: '3px' }} />
                ))}
          </div>

          <Typography variant="h6" gutterBottom>
            {t('priorities')}
          </Typography>
          <Typography variant="body2" gutterBottom>
            {t('priorities.desc')}
          </Typography>
          <Typography variant="body2" gutterBottom>
            {t('priorities.desc_list')}
          </Typography>
          <div style={{ paddingTop: sp1, paddingBottom: sp2 }}>
            <Grid container size="grow">
              {constants ? (
                <>
                  {Object.entries(constants.priorities)
                    .sort((a: [string, [number, number]], b: [string, [number, number]]) => a[1][0] - b[1][0])
                    .map((priority: [string, [number, number]], id) => (
                      <Grid key={id} size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 2 }}>
                        <div style={{ display: 'inline-block', fontWeight: 500 }}>{priority[0]}:&nbsp;&nbsp;</div>
                        <div style={{ display: 'inline-block', fontWeight: 300 }}>
                          {`${priority[1][0]} - ${priority[1][1]}`}
                        </div>
                      </Grid>
                    ))}
                </>
              ) : (
                [...Array(8)].map((_, i) => (
                  <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 2 }}>
                    <div style={{ display: 'inline-block', fontWeight: 500 }}>
                      <Skeleton key={i} style={{ height: '2rem', width: '5rem', margin: '2px' }} />
                    </div>
                    <div style={{ display: 'inline-block' }}>
                      <Skeleton key={i} style={{ height: '2rem', width: '3rem', margin: '2px' }} />
                    </div>
                  </Grid>
                ))
              )}
            </Grid>
            <div style={{ paddingTop: sp1, paddingBottom: sp2 }}>
              <Typography variant="body2" gutterBottom style={{ fontWeight: 'bold' }}>
                {t('priorities.note')}
              </Typography>
            </div>
          </div>

          <Typography variant="h6" gutterBottom>
            {t('file_types')}
          </Typography>
          <Typography variant="body2" gutterBottom>
            {t('file_types.desc')}
          </Typography>
          <Typography variant="body2" gutterBottom>
            {t('file_types.specific')}
          </Typography>
          <div style={{ paddingTop: sp1, paddingBottom: sp2 }}>
            <Grid container size="grow">
              {constants
                ? constants.file_types.map((type, id) =>
                    type[0] !== '*' && type[1].length !== 0 ? (
                      <Grid key={id} size={{ xs: 12, md: 6, lg: 4, xl: 3 }}>
                        <div style={{ display: 'inline-block', fontWeight: 500 }}>{type[0]}</div>
                        <div style={{ display: 'inline-block', fontWeight: 300 }}>
                          &nbsp;::&nbsp;{type[1].join(', ')}
                        </div>
                      </Grid>
                    ) : null
                  )
                : [...Array(40)].map((_, i) => (
                    <Grid key={i} size={{ xs: 12, md: 6, lg: 4, xl: 3 }}>
                      <div style={{ display: 'inline-block', fontWeight: 500 }}>
                        <Skeleton style={{ height: '2rem', width: '4rem', margin: '2px' }} />
                      </div>
                      <div style={{ display: 'inline-block' }}>
                        <Skeleton style={{ height: '2rem', width: '8rem', margin: '2px' }} />
                      </div>
                    </Grid>
                  ))}
            </Grid>
          </div>
          <Typography variant="body2" gutterBottom>
            {t('file_types.non_specific')}
          </Typography>
          <div style={{ paddingTop: sp1, paddingBottom: sp2 }}>
            <Grid container size="grow">
              {constants
                ? constants.file_types.map((type, id) =>
                    type[0] !== '*' && type[1].length === 0 ? (
                      <Grid key={id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                        <div style={{ display: 'inline-block', fontWeight: 500 }}>{type[0]}</div>
                      </Grid>
                    ) : null
                  )
                : [...Array(60)].map((_, i) => (
                    <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                      <div style={{ display: 'inline-block', fontWeight: 500 }}>
                        <Skeleton style={{ height: '2rem', width: '8rem', margin: '2px' }} />
                      </div>
                    </Grid>
                  ))}
            </Grid>
          </div>
          <Typography variant="body2" gutterBottom>
            {t('file_types.non_specific_service')}
          </Typography>
          <div style={{ paddingTop: sp1, paddingBottom: sp2 }}>
            {constants ? (
              <div style={{ fontWeight: 500 }}>{constants.file_types[0][1].join(', ')}</div>
            ) : (
              <Skeleton style={{ height: '2rem' }} />
            )}
          </div>

          <Typography variant="h6" gutterBottom>
            {t('config')}
          </Typography>
          <Typography variant="body2" gutterBottom>
            {t('config.desc')}
          </Typography>
          <div style={{ paddingTop: sp1, paddingBottom: sp2 }}>
            {configuration
              ? Object.keys(configuration).map((key, idx) => (
                  <Grid key={idx} container spacing={1}>
                    <Grid
                      size={{ xs: 12, sm: 5, md: 4, lg: 3 }}
                      style={{
                        overflowX: 'hidden',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      <span style={{ fontWeight: 500 }}>{key}</span>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 7, md: 8, lg: 9 }}>
                      <div style={{ fontWeight: 300 }}>
                        {typeof configuration[key] !== 'object' ? (
                          <div>{String(configuration[key])}</div>
                        ) : isArrayOfArray(configuration[key]) ? (
                          configuration[key].map((sub_key, sub_idx) => (
                            <div key={sub_idx} style={{ display: 'flex' }}>
                              <div style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{sub_key[0]}:&nbsp;</div>
                              <div>{sub_key[1].join(', ')}</div>
                            </div>
                          ))
                        ) : (
                          <div>{configuration[key].join(' | ')}</div>
                        )}
                      </div>
                    </Grid>
                  </Grid>
                ))
              : [...Array(10)].map((_, i) => (
                  <Grid key={i} container spacing={1}>
                    <Grid key={i} size={{ xs: 12, sm: 5, md: 4, lg: 3 }}>
                      <Skeleton style={{ height: '2rem' }} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 7, md: 8, lg: 9 }}>
                      <Skeleton style={{ height: '2rem' }} />
                    </Grid>
                  </Grid>
                ))}
          </div>
        </div>
      </div>
    </PageFullWidth>
  );
});

HelpConfigurationPage.displayName = 'HelpConfigurationPage';

export const HelpConfigurationRoute = createAppRoute({
  component: HelpConfigurationPage,

  path: '/help/configuration',

  ancestor: '/help',
  shortname: () => ['app_route.help_configuration.shortname', { ns: 'helpConfiguration' }],
  fullname: () => ['app_route.help_configuration.fullname', { ns: 'helpConfiguration' }],
  shorticon: () => <SettingsApplicationsOutlinedIcon />,
  fullicon: () => <SettingsApplicationsOutlinedIcon />
});
