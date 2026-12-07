# Feature Flags

Feature flags control access to experimental frontend behaviour while features
are being developed and tested.

- Import `useIsAppFeatureEnabled` and `AppFeatureFlagged` from `layout/feature-flag`.
  Use the hook for conditional behaviour and the component to render a subtree
  only when its flag is enabled.
- Unknown or missing flags are resolved as disabled.
- Store providers support scoped flag state, with administrator-only loading
  and saving of application flags in localStorage.
- Frontend flags are not authorization; backend permissions must still protect
  restricted data and actions.
- Flags can be managed under the user's settings page (`/settings`)

## Developer Guide

Declare application flags in [the registry](../../app/layout.feature-flag.ts) and
add them to `ALL_FEATURE_FLAG_DEFINITIONS`. Registered flags appear in settings
and start disabled unless overridden. Add each `descriptionKey` to both
[English](../../app/core.i18n.en.json) and [French](../../app/core.i18n.fr.json)
translations.

Visit `/development/feature-flags` for setup guidance, API examples, and live
demonstrations. The page is available to administrators in development and
staging environments.

See the [development route](../../routes/development-feature-flags/development-feature-flags.route.tsx)
for its implementation.
