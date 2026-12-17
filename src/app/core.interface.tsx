declare global {
  /** Transient UI state managed by the interface store — nothing is persisted. */
  type AppInterfaceStore = {
    /** Template-level runtime measurements. */
    template: {
      /** Last measured appbar height in pixels. */
      appBarHeight: number;
    };
  };
}

export const DEFAULT_APP_INTERFACE_STORE: AppInterfaceStore = {
  template: {
    appBarHeight: -1
  }
};
