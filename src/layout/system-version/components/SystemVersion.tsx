import type { SxProps, Theme } from '@mui/material';
import { Typography, useTheme } from '@mui/material';
import useALContext from 'core/config/useALContext';
import type { SystemType } from 'models/base/config';
import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

const SYSTEM_TYPE_TRANSLATION_KEYS = {
  development: 'environment.development',
  staging: 'environment.staging'
} satisfies Record<Exclude<SystemType, 'production'>, string>;

type SystemVersionSxArray = Extract<NonNullable<SxProps<Theme>>, readonly unknown[]>;

const isSystemVersionSxArray = (sx: SxProps<Theme> | undefined): sx is SystemVersionSxArray => Array.isArray(sx);

//*****************************************************************************************
// System Version
//*****************************************************************************************

/** Props for the SystemVersion component. */
export type SystemVersionProps = {
  /** Optional class name override for custom styling or print hiding. */
  className?: string;
  /** Optional MUI style overrides for dynamic positioning. */
  sx?: SxProps<Theme>;
};

export const SystemVersion = memo(({ className = 'no-print', sx }: SystemVersionProps) => {
  const theme = useTheme();
  const { t } = useTranslation(['systemVersion']);
  const { configuration } = useALContext();

  const systemType = configuration?.system?.type;
  const systemVersion = configuration?.system?.version;

  const systemVersionSx = useMemo<SxProps<Theme>>(
    () => [
      {
        position: 'fixed',
        bottom: theme.spacing(1),
        opacity: 0.4,
        zIndex: 10000,
        pointerEvents: 'none'
      },
      ...(isSystemVersionSxArray(sx) ? sx : sx ? [sx] : [])
    ],
    [sx, theme]
  );

  return systemType && systemType !== 'production' ? (
    <Typography className={className} variant="body2" sx={systemVersionSx}>
      {`Assemblyline ${systemVersion ?? ''} :: `}
      <span style={{ textTransform: 'capitalize' }}>{t(SYSTEM_TYPE_TRANSLATION_KEYS[systemType])}</span>
    </Typography>
  ) : null;
});

SystemVersion.displayName = 'SystemVersion';
