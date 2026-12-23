import PendingOutlinedIcon from '@mui/icons-material/PendingOutlined';
import { CircularProgress } from '@mui/material';
import { createAppRoute } from 'core/router';
import { useAppBannerVert } from 'core/template/components/app/hooks';
import { memo } from 'react';

export type LoadingPageProps = {
  showImage?: boolean;
};

export const LoadingPage = memo(({ showImage = true }: LoadingPageProps) => {
  const banner = useAppBannerVert();
  return (
    <div
      style={{
        textAlign: 'center',
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)'
      }}
    >
      {showImage && banner}
      <CircularProgress variant="indeterminate" />
    </div>
  );
});

LoadingPage.displayName = 'LoadingPage';

export const LoadingRoute = createAppRoute({
  component: LoadingPage,

  path: '/loading',

  shortname: () => ['app_route.loading.shortname', { ns: 'alerts' }],
  fullname: () => ['app_route.loading.fullname', { ns: 'alerts' }],
  shorticon: () => <PendingOutlinedIcon />,
  fullicon: () => <PendingOutlinedIcon />
});
