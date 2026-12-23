# layout/system-version

Displays the system software version and localized environment label as a watermark on non-production environments.

## Responsibilities

- Renders a fixed footer watermark displaying Assemblyline system version and environment type (e.g., `Assemblyline 4.5.0 :: staging`)
- Reads system configuration from the authenticated app context
- Automatically hides until system configuration is available and in production environments (`system.type === 'production'`)
- Measures the permanent left-navigation drawer and positions the fixed watermark to its right
- Observes only the left-navigation container while the watermark is visible, updating its position when the drawer is added or resized

## Key Files

| File                           | Purpose                                                                                                   |
| ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `components/SystemVersion.tsx` | `SystemVersion` memoized component                                                                        |
| `system-version.models.ts`     | Type definitions and default models for system version info                                               |
| `system-version.providers.tsx` | `AppSystemVersionLayout` wrapper that tracks the permanent left-navigation drawer and manages positioning |
| `index.ts`                     | Barrel exports                                                                                            |

## Usage

```tsx
import { AppSystemVersionLayout } from 'layout/system-version';

export const AppLayout = () => (
  <AppSystemVersionLayout>
    <MainContent />
  </AppSystemVersionLayout>
);
```
