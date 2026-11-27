# Feature Flags

Feature flags control access to experimental frontend behaviour while features
are being developed and tested.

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
