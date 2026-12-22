import { useAppNavigate, useAppRouterStore } from 'core/router';
import { useCallback } from 'react';

/**
 * @name useIsDrawerOpen
 * @description Returns whether the app drawer is currently open (more than one panel active).
 * @returns Boolean indicating drawer open state
 */
export const useIsDrawerOpen = (): boolean => useAppRouterStore(state => state.panels.length > 1);

/**
 * @name useAppDrawerClose
 * @description Returns a callback that closes the current panel while preserving the primary page.
 * @returns Callback to close the drawer
 */
export const useAppDrawerClose = (): (() => void) => {
  const navigate = useAppNavigate();

  return useCallback(() => {
    navigate.at(1).closePanel({ route: '/submit' });
  }, [navigate]);
};
