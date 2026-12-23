import type { AppDebugStoreHistory, AppDebugStoreName } from 'layout/debug/debug.models';
import { DEFAULT_APP_DEBUG_STORE_HISTORY, DEFAULT_APP_DEBUG_STORE_NAME } from 'layout/debug/debug.models';

declare global {
  /** Transient UI state managed by the interface store — nothing is persisted. */
  type AppInterfaceStore = {
    /** Debug panel state. */
    debug: {
      /** Captured snapshot history per observed store. */
      history: AppDebugStoreHistory;
      /** Active debug panel, or null when the panel is closed. */
      mode: null | 'api' | 'store';
      /** Identifier handed to the next captured snapshot. */
      nextSnapshotId: number;
      /** Selected snapshot, or null to follow the latest one. */
      snapshotId: number;
      /** Store currently inspected in the debug panel. */
      store: AppDebugStoreName;
    };
    /** Side drawer panel state. */
    drawer: {
      /** Whether the drawer is expanded to maximized width. */
      maximized: boolean;
    };
    /** Template-level runtime measurements. */
    template: {
      /** Last measured appbar height in pixels. */
      appBarHeight: number;
    };
  };
}

export const DEFAULT_APP_INTERFACE_STORE: AppInterfaceStore = {
  debug: {
    history: DEFAULT_APP_DEBUG_STORE_HISTORY,
    mode: null,
    nextSnapshotId: 0,
    snapshotId: null,
    store: DEFAULT_APP_DEBUG_STORE_NAME
  },
  drawer: {
    maximized: false
  },
  template: {
    appBarHeight: -1
  }
};
