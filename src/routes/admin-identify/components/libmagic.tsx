import Editor, { DiffEditor, loader } from '@monaco-editor/react';
import { Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, useTheme } from '@mui/material';
import useMyAPI from 'core/api/hooks/useMyAPI';
import useMySnackbar from 'core/snackbar/snackbar.hooks';
import { useAppTheme } from 'core/template/components/app/hooks';
import { memo, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReactResizeDetector from 'react-resize-detector';
import { Button } from 'ui/buttons/Button';
import { PageHeader } from 'ui/layouts/PageHeader';

loader.config({ paths: { vs: '/cdn/monaco_0.35.0/vs' } });

const magicDef = {
  defaultToken: '',
  digits: /\d+(_+\d+)*/,
  octaldigits: /[0-7]{1,3}/,
  hexdigits: /[0-9a-fA-F]+/,
  keywords: [],
  tokenizer: {
    root: [
      { include: '@offset' },
      { include: '@operators' },
      { include: '@strings' },
      { include: '@whitespace' },
      { include: '@numbers' },
      { include: '@tags' }
    ],
    offset: [[/^[>&\d]*[&+()\d\w.\-*]+/, 'keyword']],
    operators: [[/\s+([=!<>&^?]|\\x)/, 'number.hex']],
    whitespace: [
      [/^\s*#([ =|].*)?$/, 'comment'],
      [/\s+/, 'white']
    ],
    numbers: [
      [/0[xX]@hexdigits/, 'number'],
      [/\\@octaldigits/, 'number'],
      [/(@digits)/, 'number']
    ],
    strings: [
      [
        /\s+((be|le)?(short|long|quad|float|double|date|qdate|ldate|qldate|qwdate|id3|string16)|byte|string|pstring|melong|medate|meldate|indirect|name|use|regex|search|default|clear)(?=[^\w]|$)/,
        'string'
      ]
    ],
    tags: [[/custom: [\w/]+/, 'attribute.name']]
  }
};

// This config defines the editor's behavior.
const magicConfig = {
  comments: {
    lineComment: '#'
  },
  brackets: []
};

export type LibMagicProps = {
  reload: (defValue?: boolean, autoOpen?: (open: boolean) => void) => void;
  magicFile: string | null;
  originalMagicFile: string | null;
  setMagicFile: (value: string | null | undefined) => void;
};

export const LibMagic = memo(({ reload, magicFile, originalMagicFile, setMagicFile }: LibMagicProps) => {
  const { t, i18n } = useTranslation(['adminIdentify']);
  const theme = useTheme();
  const containerEL = useRef<HTMLDivElement>(null);
  const containerDialogEL = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const { showSuccessMessage } = useMySnackbar();
  const { apiCall } = useMyAPI();
  const { isDark } = useAppTheme();

  useEffect(() => {
    if (!magicFile) reload();
    // I cannot find a way to hot switch monaco editor's locale but at least I can load
    // the right language on first load...
    if (i18n.language === 'fr') {
      loader.config({ 'vs/nls': { availableLanguages: { '*': 'fr' } } });
    } else {
      loader.config({ 'vs/nls': { availableLanguages: { '*': '' } } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveChanges = tagData => {
    setOpen(false);
    apiCall({
      method: 'PUT',
      url: '/api/v4/system/identify/magic/',
      body: tagData,
      onSuccess: api_data => {
        reload();
        showSuccessMessage(t('save.success.magic'));
      }
    });
  };

  const onMount = editor => {
    editor.focus();
  };

  const beforeMount = monaco => {
    if (!monaco.languages.getLanguages().some(({ id }) => id === 'magic')) {
      // Register a new language
      monaco.languages.register({ id: 'magic' });
      // Register a tokens provider for the language
      monaco.languages.setMonarchTokensProvider('magic', magicDef);
      // Set the editing configuration for the language
      monaco.languages.setLanguageConfiguration('magic', magicConfig);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={() => setOpen(false)} aria-labelledby="dialog-title" fullWidth maxWidth="md">
        <DialogTitle id="dialog-title">{t('save.title')}</DialogTitle>
        <DialogContent>
          <div style={{ border: `1px solid ${theme.palette.divider}` }}>
            <ReactResizeDetector handleWidth targetRef={containerDialogEL}>
              {({ width }) => (
                <div ref={containerDialogEL}>
                  <DiffEditor
                    language="magic"
                    theme={isDark ? 'vs-dark' : 'vs'}
                    original={originalMagicFile}
                    width={width}
                    height="50vh"
                    loading={t('loading.magic')}
                    modified={magicFile}
                    beforeMount={beforeMount}
                    options={{ links: false, renderSideBySide: false, readOnly: true }}
                  />
                </div>
              )}
            </ReactResizeDetector>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} color="secondary">
            {t('save.cancelText')}
          </Button>
          <Button onClick={() => saveChanges(magicFile)} color="primary">
            {t('save.acceptText')}
          </Button>
        </DialogActions>
      </Dialog>

      <PageHeader
        primary={t('title.magic')}
        slotProps={{
          root: { style: { marginBottom: theme.spacing(1) } },
          primary: { variant: 'h5' },
          actions: { spacing: 1 }
        }}
        actions={
          <>
            <Button size="small" variant="outlined" onClick={() => reload(true, setOpen)}>
              {t('reset')}
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={() => setMagicFile(originalMagicFile)}
              disabled={magicFile === originalMagicFile}
            >
              {t('undo')}
            </Button>
            <Button
              variant="contained"
              size="small"
              color="primary"
              disabled={magicFile === originalMagicFile}
              onClick={() => setOpen(true)}
            >
              {t('save')}
            </Button>
          </>
        }
      />

      <div
        ref={containerEL}
        style={{
          flexGrow: 1,
          border: `1px solid ${theme.palette.divider}`,
          position: 'relative'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0
          }}
        >
          <ReactResizeDetector handleHeight handleWidth targetRef={containerEL}>
            {({ width, height }) => (
              <div ref={containerEL}>
                {magicFile !== null ? (
                  <>
                    <Editor
                      language="magic"
                      width={width}
                      height={height}
                      theme={isDark ? 'vs-dark' : 'vs'}
                      loading={t('loading.magic')}
                      value={magicFile}
                      onChange={setMagicFile}
                      beforeMount={beforeMount}
                      onMount={onMount}
                      options={{ links: false }}
                    />
                  </>
                ) : (
                  <Skeleton width={width} height={height} variant="rectangular" animation="wave" />
                )}
              </div>
            )}
          </ReactResizeDetector>
        </div>
      </div>
    </>
  );
});
