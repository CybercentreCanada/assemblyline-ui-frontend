import { render, screen, waitFor } from '@testing-library/react';
import { DisplaySection } from 'routes/file-viewer/components/display';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type ApiCallProps = {
  url: string;
  onEnter?: () => void;
  onFailure?: (response: { api_error_message: string }) => void;
  onSuccess: (response: { api_response: { content: string; truncated: boolean } }) => void;
};

const mocks = vi.hoisted(() => ({
  apiCall: vi.fn<(props: ApiCallProps) => void>(),
  closeSnackbar: vi.fn(),
  showErrorMessage: vi.fn()
}));

vi.mock('core/api/hooks/useMyAPI', () => ({
  default: () => ({ apiCall: mocks.apiCall })
}));

vi.mock('core/snackbar/snackbar.hooks', () => ({
  default: () => ({
    closeSnackbar: mocks.closeSnackbar,
    showErrorMessage: mocks.showErrorMessage
  })
}));

vi.mock('core/template/components/app/hooks', () => ({
  useAppUser: () => ({ user: { roles: ['file_detail'] } })
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: { language: 'en' },
    t: (key: string) => key
  })
}));

vi.mock('routes/forbidden/forbidden.route', () => ({
  default: () => <div>Forbidden</div>
}));

vi.mock('ui/MonacoEditor', () => ({
  default: ({ value }: { value: string }) => <div aria-label="editor">{value}</div>,
  LANGUAGE_SELECTOR: {}
}));

// Tests for DisplaySection component
describe('<DisplaySection />', () => {
  // Mock API call for tests
  beforeEach(() => {
    mocks.apiCall.mockImplementation(({ onSuccess, url }) => {
      const utf8 = url.includes('encoding=utf-8');
      onSuccess({
        api_response: {
          content: utf8 ? 'Crème brûlée' : 'Cr.me br.l.e',
          truncated: utf8
        }
      });
    });
  });

  // ASCII content test (Characters outside the visible ASCII range to be replaced with dots)
  it('requests and displays ASCII content by default', async () => {
    render(<DisplaySection sha256="test-sha256" />);

    expect(await screen.findByLabelText('editor')).toHaveTextContent('Cr.me br.l.e');
    expect(mocks.apiCall).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/api/v4/file/display/test-sha256/?encoding=ascii'
      })
    );
  });

  // UTF-8 content test (shows the original content within the visible UTF-8 range)
  it('displays the expected text when switching from ASCII to UTF-8', async () => {
    // Start with ASCII
    const { rerender } = render(<DisplaySection sha256="test-sha256" />);
    expect(await screen.findByLabelText('editor')).toHaveTextContent('Cr.me br.l.e');

    // Switch to UTF-8
    rerender(<DisplaySection sha256="test-sha256" encoding="utf-8" />);

    // Wait for UTF-8 content to load and confirm it displays correctly
    await waitFor(() => {
      expect(screen.getByLabelText('editor')).toHaveTextContent('Crème brûlée');
    });
  });
});
