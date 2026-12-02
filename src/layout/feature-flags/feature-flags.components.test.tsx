import { act, cleanup, render } from '@testing-library/react';
import { AppFeatureFlagEnabled, AppFeatureFlagSubscribe } from 'layout/feature-flags/feature-flags.components';
import { useUpdateAppFeatureFlag } from 'layout/feature-flags/feature-flags.hooks';
import type { AppFeatureFlagDefinition, AppFeatureFlagStore } from 'layout/feature-flags/feature-flags.models';
import { AppFeatureFlagsStoreProvider } from 'layout/feature-flags/feature-flags.providers';
import type { PropsWithChildren } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Test flags are cast so the tests do not depend on the flags defined by the application
const FLAG_A = 'flag-a' as AppFeatureFlags;

vi.mock('core/config/useALContext', () => ({ default: vi.fn() }));

afterEach(cleanup);

const DEFINITIONS = [
  { flag: FLAG_A, descriptionKey: 'demo.description', state: 'beta' }
] as const satisfies readonly AppFeatureFlagDefinition[];

const renderWithStore = (ui: React.ReactElement, store: AppFeatureFlagStore) =>
  render(ui, {
    wrapper: ({ children }: PropsWithChildren) => (
      <AppFeatureFlagsStoreProvider data={store}>{children}</AppFeatureFlagsStoreProvider>
    )
  });

describe('AppFeatureFlagEnabled', () => {
  it.each([true, false])('passes the stored enabled state %s to its children', enabled => {
    const { container } = renderWithStore(
      <AppFeatureFlagEnabled flag={FLAG_A}>{isEnabled => <span>{String(isEnabled)}</span>}</AppFeatureFlagEnabled>,
      { flags: [{ flag: FLAG_A, enabled }] }
    );

    expect(container.textContent).toBe(String(enabled));
  });
});

describe('AppFeatureFlagSubscribe', () => {
  it('combines the stored enabled state with the flag definition', () => {
    const children = vi.fn(() => null);

    renderWithStore(
      <AppFeatureFlagSubscribe definitions={DEFINITIONS} flag={FLAG_A}>
        {children}
      </AppFeatureFlagSubscribe>,
      { flags: [{ flag: FLAG_A, enabled: true }] }
    );

    expect(children).toHaveBeenCalledWith({
      descriptionKey: 'demo.description',
      enabled: true,
      flag: FLAG_A,
      state: 'beta'
    });
  });

  it('treats a flag missing from the store as disabled and follows store updates', () => {
    const Toggle = () => {
      const update = useUpdateAppFeatureFlag();
      return <button onClick={() => update(FLAG_A, true)}>enable</button>;
    };
    const { container, getByText } = renderWithStore(
      <>
        <AppFeatureFlagSubscribe definitions={DEFINITIONS} flag={FLAG_A}>
          {({ enabled }) => <span>{String(enabled)}</span>}
        </AppFeatureFlagSubscribe>
        <Toggle />
      </>,
      { flags: [] }
    );

    expect(container.querySelector('span')?.textContent).toBe('false');
    act(() => getByText('enable').click());
    expect(container.querySelector('span')?.textContent).toBe('true');
  });

  it('renders nothing for a flag without a definition', () => {
    const children = vi.fn(() => <span>rendered</span>);

    const { container } = renderWithStore(
      <AppFeatureFlagSubscribe definitions={[]} flag={FLAG_A}>
        {children}
      </AppFeatureFlagSubscribe>,
      { flags: [{ flag: FLAG_A, enabled: true }] }
    );

    expect(children).not.toHaveBeenCalled();
    expect(container.textContent).toBe('');
  });
});
