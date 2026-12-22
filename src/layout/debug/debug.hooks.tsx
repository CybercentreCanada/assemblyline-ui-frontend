import { useAppConfigStoreApi, useAppConfigStoreSubscriberCount } from 'core/config';
import {
  getAppInterfaceStateFromApi,
  useAppInterfaceStore,
  useAppInterfaceStoreApi,
  useAppInterfaceStoreSubscriberCount,
  useAppSetInterfaceStore
} from 'core/interface';
import {
  getAppPreferenceStateFromApi,
  useAppPreferenceStoreApi,
  useAppPreferenceStoreSubscriberCount
} from 'core/preference';
import {
  useAppLocationParamStoreApi,
  useAppLocationParamStoreSubscriberCount,
  useAppNavigationStoreApi,
  useAppNavigationStoreSubscriberCount,
  useAppRouterStoreApi,
  useAppRouterStoreSubscriberCount
} from 'core/router';
import type { AppDebugStoreHistory, AppDebugStoreName } from 'layout/debug';
import { getDefaultAppDebugStoreHistory } from 'layout/debug/debug.models';
import { serializeAppDebugState } from 'layout/debug/debug.utils';
import { useEffect, useMemo } from 'react';

//*****************************************************************************************
// Debug Stores
//*****************************************************************************************

type AppDebugStoreEntry = {
  name: AppDebugStoreName;
  getState: () => unknown;
  subscribe: (listener: () => void) => () => void;
};

const NOOP_UNSUBSCRIBE = () => undefined;

const omitStateKey = (state: unknown, key: string): unknown => {
  if (!state || typeof state !== 'object') return state;

  const next = { ...(state as Record<string, unknown>) };
  delete next[key];
  return next;
};

// The panel's own state lives in the interface store, so it is excluded to avoid recording itself.
const getSnapshotValue = (name: AppDebugStoreName, state: unknown): string =>
  serializeAppDebugState(name === 'Interface' ? omitStateKey(state, 'debug') : state);

/**
 * @name useAppDebugStoreHistory
 * @description Subscribes to every application zustand store and records a serialized snapshot
 *              into the interface store each time one of them changes.
 * @returns Snapshot history keyed by store name, oldest first
 */
export const useAppDebugStoreHistory = (): AppDebugStoreHistory => {
  const configApi = useAppConfigStoreApi();
  const interfaceApi = useAppInterfaceStoreApi();
  const preferenceApi = useAppPreferenceStoreApi();
  const routerApi = useAppRouterStoreApi();
  const navigationApi = useAppNavigationStoreApi();
  const locationApi = useAppLocationParamStoreApi();

  const history = useAppInterfaceStore(s => s.debug.history);
  const setInterfaceStore = useAppSetInterfaceStore();

  const entries = useMemo<AppDebugStoreEntry[]>(
    () => [
      {
        name: 'Config',
        getState: () => configApi?.getState(),
        subscribe: listener => configApi?.subscribe(listener) ?? NOOP_UNSUBSCRIBE
      },
      {
        name: 'Interface',
        getState: () => interfaceApi?.getState(),
        subscribe: listener => interfaceApi?.subscribe(listener) ?? NOOP_UNSUBSCRIBE
      },
      {
        name: 'Preference',
        getState: () => preferenceApi?.getState(),
        subscribe: listener => preferenceApi?.subscribe(listener) ?? NOOP_UNSUBSCRIBE
      },
      {
        name: 'Router',
        getState: () => routerApi?.getState(),
        subscribe: listener => routerApi?.subscribe(listener) ?? NOOP_UNSUBSCRIBE
      },
      {
        name: 'Navigation',
        getState: () => navigationApi?.getState(),
        subscribe: listener => navigationApi?.subscribe(listener) ?? NOOP_UNSUBSCRIBE
      },
      {
        name: 'Location',
        getState: () => locationApi?.getState(),
        subscribe: listener => locationApi?.subscribe(listener) ?? NOOP_UNSUBSCRIBE
      }
    ],
    [configApi, interfaceApi, locationApi, navigationApi, preferenceApi, routerApi]
  );

  useEffect(() => {
    const append = (name: AppDebugStoreName, value: string) => {
      const { debug } = getAppInterfaceStateFromApi(interfaceApi);

      if (debug.mode !== 'store') return;

      const snapshots = debug.history[name] ?? [];

      // Bail out before writing, otherwise recording the interface store would notify itself forever.
      if (snapshots[snapshots.length - 1]?.value === value) return;

      const maxSnapshots = getAppPreferenceStateFromApi(preferenceApi).debug.maxSnapshots;

      setInterfaceStore(s => {
        const currentSnapshots = s.debug.history[name] ?? [];

        return {
          debug: {
            ...s.debug,
            history: {
              ...s.debug.history,
              [name]: [...currentSnapshots, { id: s.debug.nextSnapshotId, timestamp: Date.now(), value }].slice(
                -maxSnapshots
              )
            },
            nextSnapshotId: s.debug.nextSnapshotId + 1
          }
        };
      });
    };

    const unsubscribes = entries.map(entry => {
      append(entry.name, getSnapshotValue(entry.name, entry.getState()));
      return entry.subscribe(() => append(entry.name, getSnapshotValue(entry.name, entry.getState())));
    });

    return () => {
      unsubscribes.forEach(unsubscribe => unsubscribe());
      setInterfaceStore(s => ({
        debug: {
          ...s.debug,
          history: getDefaultAppDebugStoreHistory(),
          nextSnapshotId: 0,
          snapshotId: null
        }
      }));
    };
  }, [entries, interfaceApi, preferenceApi, setInterfaceStore]);

  return history;
};

/**
 * @name useAppDebugStoreListenerCounts
 * @description Reads how many listeners each application zustand store currently has.
 * @returns Listener count keyed by store name; always 0 outside development
 */
export const useAppDebugStoreListenerCounts = (): Record<AppDebugStoreName, number> => {
  const config = useAppConfigStoreSubscriberCount();
  const interfaceStore = useAppInterfaceStoreSubscriberCount();
  const preference = useAppPreferenceStoreSubscriberCount();
  const router = useAppRouterStoreSubscriberCount();
  const navigation = useAppNavigationStoreSubscriberCount();
  const location = useAppLocationParamStoreSubscriberCount();

  return useMemo(
    () => ({
      Config: config,
      Interface: interfaceStore,
      Preference: preference,
      Router: router,
      Navigation: navigation,
      Location: location
    }),
    [config, interfaceStore, location, navigation, preference, router]
  );
};
