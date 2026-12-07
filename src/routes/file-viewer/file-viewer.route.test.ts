import { DEFAULT_TAB, TAB_OPTIONS } from 'routes/file-viewer/file-viewer.route';
import { describe, expect, it } from 'vitest';

describe('file viewer tabs', () => {
  it('keeps the ASCII tab as the default and includes UTF-8 for direct links', () => {
    expect(DEFAULT_TAB).toBe('ascii');
    expect(TAB_OPTIONS).toContain('utf8');
  });
});
