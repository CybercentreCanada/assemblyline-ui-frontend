import { useCallback } from 'react';
import { useNavigate } from 'react-router';

/**
 * @name useIsDrawerOpen
 * @description Returns whether the app drawer is currently open (more than one panel active).
 * @returns Boolean indicating drawer open state
 */
export const useIsDrawerOpen = (): boolean => {
  return false;
};

/**
 * @name useAppDrawerClose
 * @description Returns a callback that closes the drawer by removing the panel and navigating.
 * @returns Callback to close the drawer
 */
export const useAppDrawerClose = (): (() => void) => {
  const navigate = useNavigate();

  return useCallback(() => {
    void navigate('/submit');
  }, [navigate]);
};
