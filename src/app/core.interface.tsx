declare global {
  /** Transient UI state managed by the interface store — nothing is persisted. */
  type AppInterfaceStore = {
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
  drawer: {
    maximized: false
  },
  template: {
    appBarHeight: -1
  }
};
