import { Typography, useTheme } from '@mui/material';
import useALContext from 'core/config/useALContext';
import type { SystemVersionProps } from 'layout/system-version';
import { memo } from 'react';

//*****************************************************************************************
// SystemVersion
//*****************************************************************************************

export const SystemVersion = memo(({ className = 'no-print', style }: SystemVersionProps) => {
  const theme = useTheme();
  const { configuration } = useALContext();

  return configuration?.system?.type === 'production' ? null : (
    <Typography
      className={className}
      variant="body2"
      style={{
        position: 'fixed',
        bottom: theme.spacing(1),
        opacity: 0.4,
        zIndex: 10000,
        pointerEvents: 'none',
        ...style
      }}
    >
      {`Assemblyline ${configuration.system.version} :: `}
      <span style={{ textTransform: 'capitalize' }}>{configuration.system.type}</span>
    </Typography>
  );
});

SystemVersion.displayName = 'SystemVersion';
