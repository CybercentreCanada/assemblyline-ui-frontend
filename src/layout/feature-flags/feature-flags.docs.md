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

This module defines flags in code (`ALL_FEATURE_FLAG_DEFINITIONS`), keeps their state in a store, and persists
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

- Use `useIsAppFeatureFlagEnabled` for conditional behaviour or `AppFeatureFlagEnabled` to
  conditionally render a component subtree.
- Flag names are type-checked: add a definition to `ALL_FEATURE_FLAG_DEFINITIONS` in
  `app/layout.feature-flags.ts` and import the hooks and `AppFeatureFlagEnabled` from there (they are
  created by `createAppFeatureFlags`). They autocomplete and only accept the defined names. The same
  exports from `layout/feature-flags` accept any `string`.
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
