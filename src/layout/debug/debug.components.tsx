import { List, ListItemButton, ListItemText, ListSubheader, useTheme } from '@mui/material';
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
import type { AppDebugStoreEntry, AppDebugStoreName, AppDebugStoreSnapshot } from 'layout/debug';
import {
  APP_DEBUG_STORE_NAMES,
  DEFAULT_APP_DEBUG_STORE_SNAPSHOT,
  formatAppDebugTimestamp,
  getDefaultAppDebugStoreHistory,
  getSnapshotValue,
  NOOP_UNSUBSCRIBE
} from 'layout/debug';
import { memo, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MonacoEditor } from 'ui/MonacoEditor';

const EMPTY_SNAPSHOTS: AppDebugStoreSnapshot[] = [];

const MONACO_OPTIONS = { readOnly: true, minimap: { enabled: false }, scrollBeyondLastLine: false };

//*****************************************************************************************
// Store List
//*****************************************************************************************

type AppDebugStoreListProps = {
  counts: Record<AppDebugStoreName, number>;
  listeners: Record<AppDebugStoreName, number>;
  selected: AppDebugStoreName;
  onSelect: (name: AppDebugStoreName) => void;
};

const AppDebugStoreList = memo(({ counts, listeners, selected, onSelect }: AppDebugStoreListProps) => {
  const { t } = useTranslation(['debug']);

  return (
    <List dense disablePadding subheader={<ListSubheader disableSticky>{t('stores.title')}</ListSubheader>}>
      {APP_DEBUG_STORE_NAMES.map(name => (
        <ListItemButton
          key={name}
          selected={name === selected}
          aria-pressed={name === selected}
          onClick={() => onSelect(name)}
        >
          <ListItemText
            primary={name}
            secondary={
              <span aria-live="polite" aria-atomic="true">
                {t('stores.snapshots', { count: counts[name] ?? 0 })}
                <br />
                {t('stores.listeners', { count: listeners[name] ?? 0 })}
              </span>
            }
            sx={{ marginTop: '2px', marginBottom: '2px' }}
          />
        </ListItemButton>
      ))}
    </List>
  );
});

AppDebugStoreList.displayName = 'AppDebugStoreList';

//*****************************************************************************************
// History List
//*****************************************************************************************

type AppDebugHistoryListProps = {
  snapshots: readonly AppDebugStoreSnapshot[];
  selectedId: number;
  onSelect: (id: number) => void;
};

const AppDebugHistoryList = memo(({ snapshots, selectedId, onSelect }: AppDebugHistoryListProps) => {
  const { t } = useTranslation(['debug']);

  return (
    <List dense disablePadding subheader={<ListSubheader disableSticky>{t('history.title')}</ListSubheader>}>
      {snapshots
        .map((snapshot, index) => ({ snapshot, index }))
        .reverse()
        .map(({ snapshot, index }) => (
          <ListItemButton
            key={snapshot.id}
            selected={snapshot.id === selectedId}
            aria-pressed={snapshot.id === selectedId}
            onClick={() => onSelect(snapshot.id)}
          >
            <ListItemText
              primary={t(index === snapshots.length - 1 ? 'history.latest' : 'history.snapshot', { index: index + 1 })}
              secondary={formatAppDebugTimestamp(snapshot.timestamp)}
            />
          </ListItemButton>
        ))}
    </List>
  );
});

AppDebugHistoryList.displayName = 'AppDebugHistoryList';

//*****************************************************************************************
// Debug Stores
//*****************************************************************************************

export const AppDebugStores = memo(() => {
  const theme = useTheme();
  const configApi = useAppConfigStoreApi();
  const interfaceApi = useAppInterfaceStoreApi();
  const preferenceApi = useAppPreferenceStoreApi();
  const routerApi = useAppRouterStoreApi();
  const navigationApi = useAppNavigationStoreApi();
  const locationApi = useAppLocationParamStoreApi();

  const configListeners = useAppConfigStoreSubscriberCount();
  const interfaceListeners = useAppInterfaceStoreSubscriberCount();
  const preferenceListeners = useAppPreferenceStoreSubscriberCount();
  const routerListeners = useAppRouterStoreSubscriberCount();
  const navigationListeners = useAppNavigationStoreSubscriberCount();
  const locationListeners = useAppLocationParamStoreSubscriberCount();

  const history = useAppInterfaceStore(s => s.debug.history);
  const store = useAppInterfaceStore(s => s.debug.store);
  const snapshotId = useAppInterfaceStore(s => s.debug.snapshotId);
  const setInterfaceStore = useAppSetInterfaceStore();

  const snapshots = history[store] ?? EMPTY_SNAPSHOTS;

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
              [name]: [
                ...currentSnapshots,
                { ...DEFAULT_APP_DEBUG_STORE_SNAPSHOT, id: s.debug.nextSnapshotId, timestamp: Date.now(), value }
              ].slice(-maxSnapshots)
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

  const listeners = useMemo(
    () => ({
      Config: configListeners,
      Interface: interfaceListeners,
      Preference: preferenceListeners,
      Router: routerListeners,
      Navigation: navigationListeners,
      Location: locationListeners
    }),
    [configListeners, interfaceListeners, locationListeners, navigationListeners, preferenceListeners, routerListeners]
  );

  const counts = useMemo(
    () =>
      APP_DEBUG_STORE_NAMES.reduce(
        (acc, name) => ({ ...acc, [name]: history[name]?.length ?? 0 }),
        {} as Record<AppDebugStoreName, number>
      ),
    [history]
  );

  const selected = useMemo(
    () => snapshots.find(snapshot => snapshot.id === snapshotId) ?? snapshots[snapshots.length - 1] ?? null,
    [snapshotId, snapshots]
  );

  const handleSelectStore = useCallback(
    (name: AppDebugStoreName) => setInterfaceStore(s => ({ debug: { ...s.debug, store: name, snapshotId: null } })),
    [setInterfaceStore]
  );

  const handleSelectSnapshot = useCallback(
    (id: number) => setInterfaceStore(s => ({ debug: { ...s.debug, snapshotId: id } })),
    [setInterfaceStore]
  );

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'row', minHeight: 0 }}>
      <div
        style={{
          width: '200px',
          flex: '0 0 auto',
          overflow: 'auto',
          borderRight: `1px solid ${theme.palette.divider}`
        }}
      >
        <AppDebugStoreList counts={counts} listeners={listeners} selected={store} onSelect={handleSelectStore} />
      </div>

      <MonacoEditor value={selected?.value ?? ''} language="json" options={MONACO_OPTIONS} />

      <div
        style={{ width: '200px', flex: '0 0 auto', overflow: 'auto', borderLeft: `1px solid ${theme.palette.divider}` }}
      >
        <AppDebugHistoryList snapshots={snapshots} selectedId={selected?.id ?? null} onSelect={handleSelectSnapshot} />
      </div>
    </div>
  );
});

AppDebugStores.displayName = 'AppDebugStores';
