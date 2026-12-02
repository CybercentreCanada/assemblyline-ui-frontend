# Feature Flags

**Feature flags** (also called feature toggles) are conditional checks in software code that turn features or code
paths on or off at runtime without deploying new code. They separate **deploying** code to production from
**releasing** a feature to users.

In this application they control access to experimental frontend behaviour while features are being developed and
tested.

## How Feature Flags Work

An application checks a flag's state, such as a boolean or variant value, before running a block of code. Depending on
the configuration and user context (like user ID, account tier, or region), the app runs the new path or falls back to
existing behaviour.

In this module a flag is a boolean. A flag that is missing from the store is treated as disabled, and only
administrators can load and save flag state.

### Flags can be backed by

- **Static configuration** - constants or config files bundled with the application
- **Environment variables** - values set at build or deploy time
- **A database or remote flag service** - values queried at runtime, which allows changes without a new deployment
- **Browser storage** - overrides kept per user or per browser, such as `localStorage`

This module defines flags in code (`APP_FEATURE_FLAGS_DEFINITIONS`), keeps their state in a store, and persists
administrator changes to `localStorage`.

## Common Use Cases

- **Incomplete work in production** - merge unfinished features behind a disabled flag instead of keeping long-lived branches
- **Gradual rollout** - enable a feature for a limited audience first (flag definitions are marked `alpha` or `beta` to describe their maturity)
- **Kill switch** - turn a misbehaving feature off quickly without a new deployment
- **Testing in production** - let administrators try a feature before it is released to everyone
- **Experiments** - compare the new behaviour with the existing one

## Best Practices and Risks

Best practices:

- Name flags after the feature they gate and give each one an owner and an expected removal date
- Keep the default safe: a new flag starts disabled
- Remove the flag and its unused code path once the feature is released
- Test the application with the flag both enabled and disabled
- Keep the flagged code small, such as one hook call or one `AppFeatureFlagEnabled` wrapper

Risks:

- **Flag debt** - flags that are never removed leave dead code paths and make the behaviour harder to follow
- **Combinations** - each flag doubles the number of states the application can be in, and not all combinations are tested
- **Inconsistent state** - flag values stored per browser can differ between users and between sessions
- **False security** - a hidden feature is not protected; backend permissions must still protect restricted data and actions

## In This Application

- `app/layout.feature-flags.ts` holds the application's `APP_FEATURE_FLAGS_DEFINITIONS`, `APP_FEATURE_FLAGS_STORAGE_KEY`
  and `APP_FEATURE_FLAGS_DEFAULT_STATE` (built with `createFeatureFlagDefaultState`, so each flag has the `enabled`
  value of its definition, or is disabled). `app/app.tsx` passes the storage key and default state to
  `AppFeatureFlagsProvider`, and the default state to `AppFeatureFlagsStoreProvider`, so every user sees the default
  values on the first render.
- `AppFeatureFlags` is a global type, declared in `app/layout.feature-flags.ts`, that is the union of the flag names in
  `APP_FEATURE_FLAGS_DEFINITIONS`. The hooks, components, store and utilities only accept these names, so TypeScript
  validates every flag access and autocompletes it. Tests that need their own flag names cast them, for example
  `'demo' as AppFeatureFlags`, so they do not depend on the flags the application defines.
- Use `useIsAppFeatureFlagEnabled` for conditional behaviour. For components, `AppFeatureFlagEnabled` always calls its
  children function with whether the flag is enabled, and `AppFeatureFlagSubscribe` calls it with the flag's
  definition combined with its enabled state (`AppFeatureFlag & AppFeatureFlagDefinition`). In both cases the children
  decide what to render. `AppFeatureFlagSubscribe` needs a `definitions` prop and renders nothing for a flag without a
  definition.
- A definition can set `enabled` to choose the value its flag starts with; flags without it start disabled.
- Administrators' changes are saved to `localStorage` as overrides: only flags that differ from their default are
  stored, so changing a default later reaches everyone who did not override that flag.
- Unknown or missing flags are resolved as disabled.
- Store providers support scoped flag state, with administrator-only loading
  and saving of application flags in localStorage.
- Frontend flags are not authorization; backend permissions must still protect
  restricted data and actions.
- Flags can be managed under the user's settings page (`/settings`)

## Developer Guide

Visit `/development/feature-flags` for setup guidance, API examples, and live
demonstrations. The page is available to administrators in development and
staging environments.

See the [development route](../../routes/development-feature-flags/development-feature-flags.route.tsx)
for its implementation.
