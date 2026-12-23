# layout/drawer

## 1. Purpose

Composes the responsive drawer layout used to display a secondary router panel alongside the primary application page. The module owns drawer UI and panel-aware hooks, but does not create the router, interface-store, or preference-store providers its components consume.

## 2. Features

- Opens when the router has more than one active panel.
- Closes the current panel while preserving the primary page when possible.
- Uses `/submit` as a fallback only when closing a panel leaves no usable page.
- Supports responsive drawer widths and provides a move-to-left action on XL screens.
- Retains the legacy drawer under `deprecated/` for existing consumers.

## 3. Concepts

### AppDrawerLayout

The public composition component. It renders application children beside the drawer controls and optional secondary-panel content.

Its layout is composed of:

- `AppDrawerContent` for the primary page (`children`).
- `AppDrawerContainer` for the drawer actions and optional secondary-panel content (`content`).
- `AppDrawerCloseButton` to remove the secondary panel, and `AppDrawerMoveToLeftButton` to promote that panel to the primary position on XL screens.

### Router panels

The router store is the source of truth for whether the drawer is open. Closing a panel always removes it, even when its route matches the fallback route. `/submit` is only opened when no usable panel remains.

## 4. Configuration

The module does not initialize providers or own a separate drawer context. Mount it beneath the host application's:

- `AppRouterProvider` (or another React Router provider), `AppRouterStoreProvider`, `AppNavigationStoreProvider`, `AppLocationParamStoreProvider`, and `AppPageKeyStoreProvider`
- `AppNavigationProvider` to synchronize router and navigation state, and `AppLocationParamProvider` initialized with the host application's route registry
- `AppInterfaceStoreProvider` and `AppPreferenceStoreProvider`
- MUI `ThemeProvider` and the application's i18n provider

The store providers must be initialized with the host application's router, navigation, location, page-key, interface, and preference state. `AppDrawerLayout` consumes these providers; it does not create them.

## 5. Usage

Mount `AppDrawerLayout` beneath the required application providers. Its children are the primary page; pass secondary-panel content through the optional `content` prop:

```tsx
<AppDrawerLayout content={<SecondaryPage />}>
  <PrimaryPage />
</AppDrawerLayout>
```

On XL screens, the move-to-left action promotes the secondary page to the primary panel. Closing a panel always removes it, even when its route matches `/submit`; `/submit` is opened only if no usable panel remains.

## 6. Codebase (Internals)

| File                    | Role                                                                     |
| ----------------------- | ------------------------------------------------------------------------ |
| `drawer.components.tsx` | Drawer layout, responsive container, and controls                        |
| `drawer.hooks.tsx`      | Router-panel open state and panel-close operation                        |
| `drawer.providers.tsx`  | Composes `AppDrawerLayout`; does not provide context or initialize state |
| `deprecated/`           | Legacy drawer provider and hook retained for existing app usage          |
| `index.ts`              | Public exports for the new drawer API                                    |

## 7. Related Modules

- `core/router/` - Supplies active panel state and typed panel navigation operations.
- `core/interface/` - Stores the drawer's transient maximized-width state.

- `drawer.components.tsx` — Drawer UI components (header, content, actions)
- `drawer.hooks.tsx` — Hooks for drawer state access and manipulation
- `drawer.providers.tsx` — Drawer context provider and state initialization
