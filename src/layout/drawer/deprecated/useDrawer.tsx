import type { DrawerContextProps } from 'layout/drawer/deprecated/DrawerProvider';
import { DrawerContext } from 'layout/drawer/deprecated/DrawerProvider';
import { useContext } from 'react';

export default function useDrawer(): DrawerContextProps {
  return useContext(DrawerContext);
}
