import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import { Skeleton, Typography, useTheme } from '@mui/material';
import useMyAPI from 'core/api/hooks/useMyAPI';
import useALContext from 'core/config/useALContext';
import { createAppRoute } from 'core/router';
import PageFullWidth from 'core/template/components/pages/PageFullWidth';
import { useEffectOnce } from 'core/template/components/utils/hooks/useEffectOnce';
import useDrawer from 'layout/drawer/deprecated/useDrawer';
import { memo, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ManageSignatureDetailPage } from 'routes/manage-signature-detail/manage-signature-detail.route';
import type { Cell } from 'ui/Table/enhanced_table';
import EnhancedTable from 'ui/Table/enhanced_table';

export const StatisticsSignaturesPage = memo(() => {
  const { t } = useTranslation(['statisticsSignatures']);
  const { apiCall } = useMyAPI();
  const theme = useTheme();
  const { c12nDef } = useALContext();
  const { closeGlobalDrawer, setGlobalDrawer } = useDrawer();
  const [signatureStats, setSignatureStats] = useState(null);

  const handleSignatureDelete = () => {
    closeGlobalDrawer();
    setTimeout(() => window.dispatchEvent(new CustomEvent('reloadSignatures')), 1000);
  };

  const handleRowClick = useCallback(row => {
    setGlobalDrawer(
      <ManageSignatureDetailPage signature_id={row.id} onUpdated={() => {}} onDeleted={handleSignatureDelete} />
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffectOnce(() => {
    apiCall({
      method: 'GET',
      url: '/api/v4/signature/stats/',
      onSuccess: api_data => {
        setSignatureStats(api_data.api_response);
      }
    });
  });

  const cells: Cell[] = [
    { id: 'type', break: false, numeric: false, disablePadding: false, label: t('type') },
    { id: 'source', break: true, numeric: false, disablePadding: false, label: t('source') },
    { id: 'name', break: true, numeric: false, disablePadding: false, label: t('name') },
    { id: 'count', break: false, numeric: true, disablePadding: false, label: t('count') },
    { id: 'min', break: false, numeric: true, disablePadding: false, label: t('min') },
    { id: 'avg', break: false, numeric: true, disablePadding: false, label: t('avg') },
    { id: 'max', break: false, numeric: true, disablePadding: false, label: t('max') }
  ];

  if (c12nDef.enforce) {
    cells.push({
      id: 'classification',
      break: false,
      numeric: false,
      disablePadding: false,
      label: t('classification')
    });
  }

  return (
    <PageFullWidth margin={4}>
      <div style={{ paddingBottom: theme.spacing(2) }}>
        <Typography variant="h4">{t('title')}</Typography>
      </div>

      {signatureStats ? (
        <EnhancedTable
          cells={cells}
          rows={signatureStats}
          linkPrefix="/manage/signature/"
          linkField="id"
          defaultOrderBy="type"
          onClick={handleRowClick}
        />
      ) : (
        <Skeleton height="10rem" />
      )}
    </PageFullWidth>
  );
});

StatisticsSignaturesPage.displayName = 'StatisticsSignaturesPage';

export const StatisticsSignaturesRoute = createAppRoute({
  component: StatisticsSignaturesPage,

  path: '/manage/statistics/signatures',

  ancestor: '/manage/signatures',
  shortname: () => ['app_route.statistics_signatures.shortname', { ns: 'statisticsSignatures' }],
  fullname: () => ['app_route.statistics_signatures.fullname', { ns: 'statisticsSignatures' }],
  shorticon: () => <BarChartOutlinedIcon />,
  fullicon: () => <BarChartOutlinedIcon />,

  forbidden: (_location, config) => !config.user.roles.includes('signature_view')
});
