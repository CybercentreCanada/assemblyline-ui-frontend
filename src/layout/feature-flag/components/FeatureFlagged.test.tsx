import { cleanup, render } from '@testing-library/react';
import {
  AppFeatureFlagged,
  AppFeatureFlagStoreProvider,
  type AppFeatureFlagIdentifier,
  type AppFeatureFlagStore
} from 'layout/feature-flag';
import type { PropsWithChildren } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Test flags are cast so the tests do not depend on the flags defined by the application
const FLAG_A = 'flag-a' as AppFeatureFlagIdentifier;

vi.mock('core/config/useALContext', () => ({ default: vi.fn() }));

afterEach(cleanup);

const renderWithStore = (ui: React.ReactElement, store: AppFeatureFlagStore) =>
  render(ui, {
    wrapper: ({ children }: PropsWithChildren) => (
      <AppFeatureFlagStoreProvider data={store}>{children}</AppFeatureFlagStoreProvider>
    )
  });

describe('AppFeatureFlagged', () => {
  it.each([true, false])('passes the stored enabled state %s to its children', enabled => {
    const { container } = renderWithStore(
      <AppFeatureFlagged flag={FLAG_A}>
        <span>{String(enabled)}</span>
      </AppFeatureFlagged>,
      { flags: [{ flag: FLAG_A, enabled }] }
    );

    expect(container.textContent).toBe(enabled ? String(enabled) : '');
  });
});
