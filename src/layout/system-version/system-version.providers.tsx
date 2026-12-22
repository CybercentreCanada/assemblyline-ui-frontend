import type { SxProps, Theme } from '@mui/material';
import { useTheme } from '@mui/material';
import useALContext from 'core/config/useALContext';
import { useAppLeftNav } from 'core/template/components/app/hooks';
import { SystemVersion } from 'layout/system-version/components/SystemVersion';
import type { PropsWithChildren } from 'react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';

const LEFT_NAV_CONTAINER_SELECTOR = '[data-app-left-nav-container="true"]';
const LEFT_NAV_PAPER_SELECTOR = '.MuiDrawer-docked .MuiDrawer-paper';

//*****************************************************************************************
// AppSystemVersionLayout
//*****************************************************************************************

export const AppSystemVersionLayout = memo(({ children }: PropsWithChildren) => {
  const theme = useTheme();
  const leftnav = useAppLeftNav();
  const leftnavOpen = Boolean(leftnav?.open);
  const { configuration } = useALContext();
  const systemType = configuration?.system?.type;
  const showSystemVersion = Boolean(systemType && systemType !== 'production');

  const [leftPos, setLeftPos] = useState<string | null>(null);

  const currentLeftRef = useRef<string | null>(null);
  const observedElRef = useRef<HTMLElement | null>(null);

  const getLeftNavContainer = useCallback(
    (): HTMLElement | null => document.querySelector<HTMLElement>(LEFT_NAV_CONTAINER_SELECTOR),
    []
  );

  const getLeftNavPaper = useCallback(
    (): HTMLElement | null => getLeftNavContainer()?.querySelector<HTMLElement>(LEFT_NAV_PAPER_SELECTOR) ?? null,
    [getLeftNavContainer]
  );

  const updatePosition = useCallback(() => {
    const targetEl = getLeftNavPaper();
    let newLeft: string | null = null;

    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      if (rect.right > 0) {
        newLeft = `calc(${Math.round(rect.right)}px + ${theme.spacing(1.5)})`;
      }
    }

    if (newLeft !== currentLeftRef.current) {
      currentLeftRef.current = newLeft;
      setLeftPos(newLeft);
    }
  }, [getLeftNavPaper, theme]);

  useEffect(() => {
    if (!showSystemVersion) return;

    updatePosition();

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updatePosition) : null;
    const leftNavContainer = getLeftNavContainer();

    const observeLeftNav = () => {
      const targetEl = getLeftNavPaper();
      if (targetEl !== observedElRef.current) {
        if (observedElRef.current) {
          resizeObserver?.unobserve(observedElRef.current);
        }
        observedElRef.current = targetEl;
        if (targetEl) {
          resizeObserver?.observe(targetEl);
        }
      }
      updatePosition();
    };

    const mutationObserver =
      typeof MutationObserver !== 'undefined' && leftNavContainer ? new MutationObserver(observeLeftNav) : null;
    if (mutationObserver && leftNavContainer) {
      mutationObserver.observe(leftNavContainer, { childList: true });
    }

    window.addEventListener('resize', updatePosition);
    observeLeftNav();

    return () => {
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      observedElRef.current = null;
      window.removeEventListener('resize', updatePosition);
    };
  }, [getLeftNavContainer, getLeftNavPaper, leftnavOpen, showSystemVersion, updatePosition]);

  const versionSx = useMemo<SxProps<Theme>>(() => (leftPos ? { left: leftPos } : {}), [leftPos]);

  return (
    <>
      {children}
      {showSystemVersion && <SystemVersion sx={versionSx} />}
    </>
  );
});

AppSystemVersionLayout.displayName = 'AppSystemVersionLayout';
