/** Application zustand stores that can be inspected from the debug panel. */
export const APP_DEBUG_STORE_NAMES = ['Config', 'Interface', 'Preference', 'Router', 'Navigation', 'Location'] as const;

/** Name of an application store included in debug snapshots. */
export type AppDebugStoreName = (typeof APP_DEBUG_STORE_NAMES)[number];

/** Default store name used when no debug store is selected. */
export const DEFAULT_APP_DEBUG_STORE_NAME: AppDebugStoreName = 'Config';

/** A single point-in-time serialization of a store. */
export type AppDebugStoreSnapshot = {
  /** Monotonic identifier, unique across every store. */
  id: number;
  /** Epoch milliseconds at which the snapshot was captured. */
  timestamp: number;
  /** Serialized store state. */
  value: string;
};

/** Default snapshot used when initializing snapshot data. */
export const DEFAULT_APP_DEBUG_STORE_SNAPSHOT: AppDebugStoreSnapshot = {
  id: 0,
  timestamp: 0,
  value: ''
};

/** Snapshot history keyed by store name, oldest first. */
export type AppDebugStoreHistory = Readonly<Record<AppDebugStoreName, readonly AppDebugStoreSnapshot[]>>;

/** Immutable empty history template; use the history factory for mutable state. */
export const DEFAULT_APP_DEBUG_STORE_HISTORY: AppDebugStoreHistory = Object.freeze({
  Config: Object.freeze([]),
  Interface: Object.freeze([]),
  Preference: Object.freeze([]),
  Router: Object.freeze([]),
  Navigation: Object.freeze([]),
  Location: Object.freeze([])
});

/** Describes the state and subscription API for one application store. */
export type AppDebugStoreEntry = {
  /** Name used to identify this store in debug snapshots. */
  name: AppDebugStoreName;
  /** Reads the store's current state. */
  getState: () => unknown;
  /** Subscribes to store updates and returns an unsubscribe callback. */
  subscribe: (listener: () => void) => () => void;
};

/** Default entry for a store with no connected API. */
export const DEFAULT_APP_DEBUG_STORE_ENTRY: AppDebugStoreEntry = {
  name: DEFAULT_APP_DEBUG_STORE_NAME,
  getState: () => undefined,
  subscribe: () => () => undefined
};
