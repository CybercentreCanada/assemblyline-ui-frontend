import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import {
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
  TextField,
  Typography,
  useTheme
} from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import useMyAPI from 'core/api/hooks/useMyAPI';
import useALContext from 'core/config/useALContext';
import { createAppRoute } from 'core/router';
import useMySnackbar from 'core/snackbar/snackbar.hooks';
import PageFullWidth from 'core/template/components/pages/PageFullWidth';
import { useEffectOnce } from 'core/template/components/utils/hooks/useEffectOnce';
import { HASHES } from 'models/base/badlist';
import type { Safelist } from 'models/base/safelist';
import {
  DEFAULT_SAFELIST,
  DEFAULT_SAFELIST_FILE,
  DEFAULT_SAFELIST_SIGNATURE,
  DEFAULT_SAFELIST_TAG
} from 'models/base/safelist';
import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { ForbiddenPage } from 'routes/forbidden/forbidden.page';
import { HASH_MAP, MD5_REGEX, SHA1_REGEX, SHA256_REGEX, SSDEEP_REGEX, TLSH_REGEX } from 'shared/utils/constants';
import Classification from 'ui/Classification';
import DatePicker from 'ui/DatePicker';
import { RouterPrompt } from 'ui/RouterPrompt';

type ParamProps = {
  id: string;
};

export type ManageSafelistAddPageProps = {
  safelist_id?: string;
  close?: () => void;
};

// eslint-disable-next-line no-empty-pattern
export const ManageSafelistAddPage = memo(({}: ManageSafelistAddPageProps) => {
  const { t } = useTranslation(['manageSafelistAdd']);
  const { id } = useParams<ParamProps>();
  const theme = useTheme();
  const [safelist, setSafelist] = useState<Safelist>(DEFAULT_SAFELIST);
  const [waiting, setWaiting] = useState<boolean>(false);
  const [ready, setReady] = useState<boolean>(false);
  const [modified, setModified] = useState<boolean>(false);
  const [possibleTags, setPossibleTags] = useState<string[]>([]);
  const [fileTypes, setFileTypes] = useState<string[]>([]);

  const { user: currentUser, c12nDef, indexes } = useALContext();
  const { showSuccessMessage } = useMySnackbar();
  const { apiCall } = useMyAPI();
  const navigate = useNavigate();

  useEffectOnce(() => {
    const tempTags = Object.keys(indexes.result)
      .filter(k => k.indexOf('result.sections.tags') !== -1)
      .map(k => k.slice(21));
    setPossibleTags(tempTags);
    setSafelist({
      ...safelist,
      sources: [{ ...safelist.sources[0], name: currentUser.username, classification: c12nDef.UNRESTRICTED }]
    });
    apiCall({
      url: `/api/v4/help/constants/`,
      onSuccess: response => {
        setFileTypes(response.api_response.file_types.filter(item => item[0] !== '*').map(item => item[0]));
      },
      onEnter: () => setWaiting(true),
      onExit: () => setWaiting(false)
    });
  });

  useEffect(() => {
    // If there are no type selected
    if (!safelist?.type) {
      setReady(false);
      return;
    }

    // Once the user selected the type we will lock the react router
    if (safelist?.type) {
      setModified(true);
    }

    // If there are no reason
    if (safelist?.sources[0].reason[0] === '') {
      setReady(false);
      return;
    }

    // Tag specific checks
    if (safelist?.type === 'tag') {
      // Type not in the list of valid tags
      if (!possibleTags.includes(safelist?.tag.type)) {
        setReady(false);
        return;
      }
      // There are no tag value
      if (!safelist?.tag.value) {
        setReady(false);
        return;
      }
    }
    // Signature specific checks
    if (safelist?.type === 'signature') {
      // There are no signature name
      if (!safelist?.signature.name) {
        setReady(false);
        return;
      }
    }
    // File specific checks
    else if (safelist?.type === 'file') {
      // There is not at least one hash
      if (!safelist?.hashes?.md5 && !safelist?.hashes?.sha1 && !safelist?.hashes?.sha256) {
        setReady(false);
        return;
      }

      // Invalid MD5 hash
      if (safelist?.hashes?.md5 && !safelist.hashes.md5.match(MD5_REGEX)) {
        setReady(false);
        return;
      }

      // Invalid SHA1 hash
      if (safelist?.hashes?.sha1 && !safelist.hashes.sha1.match(SHA1_REGEX)) {
        setReady(false);
        return;
      }

      // Invalid SHA256 hash
      if (safelist?.hashes?.sha256 && !safelist.hashes.sha256.match(SHA256_REGEX)) {
        setReady(false);
        return;
      }

      // Invalid SSDEEP hash
      if (safelist?.hashes?.ssdeep && !safelist.hashes.ssdeep.match(SSDEEP_REGEX)) {
        setReady(false);
        return;
      }

      // Invalid TLSH hash
      if (safelist?.hashes?.tlsh && !safelist.hashes.tlsh.match(TLSH_REGEX)) {
        setReady(false);
        return;
      }
    }

    setReady(true);
  }, [safelist, possibleTags]);

  const cleanSafelist = () => {
    const data = { ...safelist };
    if (data.type === 'tag') {
      delete data.file;
      delete data.hashes;
      delete data.signature;
    } else if (data.type === 'signature') {
      delete data.file;
      delete data.hashes;
      delete data.tag;
    } else if (data.type === 'file') {
      delete data.signature;
      delete data.tag;
      if (data.file.name[0] === '') {
        data.file.name = [];
      }
      if (data.file.type === '') {
        data.file.type = null;
      }
      for (const k in data.hashes) {
        if (data.hashes[k] === '') {
          data.hashes[k] = null;
        }
      }
    }
    return data;
  };

  const saveSafelist = () => {
    apiCall({
      url: `/api/v4/safelist/`,
      method: 'POST',
      body: cleanSafelist(),
      onSuccess: resp => {
        setModified(false);
        showSuccessMessage(t('add.success'));
        setTimeout(() => {
          void navigate(`/manage/safelist#${resp.api_response.hash}`);
          window.dispatchEvent(new CustomEvent('reloadSafelist'));
        }, 1000);
      },
      onEnter: () => setWaiting(true),
      onExit: () => setWaiting(false)
    });
  };

  const handleTypeChange = event => {
    const extras =
      event.target.value === 'tag'
        ? DEFAULT_SAFELIST_TAG
        : event.target.value === 'signature'
          ? DEFAULT_SAFELIST_SIGNATURE
          : DEFAULT_SAFELIST_FILE;
    setSafelist({ ...safelist, ...extras, type: event.target.value });
  };

  return currentUser.roles.includes('safelist_view') ? (
    <PageFullWidth margin={!id ? 2 : 4}>
      <RouterPrompt when={modified} />
      <div
        style={{
          alignItems: 'start',
          display: 'flex',
          float: 'right',
          marginTop: theme.spacing(-8),
          marginRight: theme.spacing(-1),
          position: 'sticky',
          top: theme.spacing(2),
          zIndex: 10
        }}
      >
        <Button variant="contained" onClick={saveSafelist} disabled={!ready || waiting}>
          {t('save')}
          {waiting && <CircularProgress size={24} sx={{ position: 'absolute' }} />}
        </Button>
      </div>
      <Grid container spacing={2}>
        <Grid size={{ xs: 'grow' }}>
          <Typography variant="h4">{t('title')}</Typography>
        </Grid>
        <Grid size={{ xs: 12, md: 'auto' }} alignSelf="end">
          <FormControl required>
            <FormLabel id="type-radio-buttons-group-label">{t('type.title')}</FormLabel>
            <RadioGroup
              row
              aria-labelledby="type-radio-buttons-group-label"
              name="type-radio-buttons-group"
              value={safelist.type}
              onChange={handleTypeChange}
            >
              <FormControlLabel value="file" control={<Radio />} label={t('file')} />
              <FormControlLabel value="tag" control={<Radio />} label={t('tag')} />
              <FormControlLabel value="signature" control={<Radio />} label={t('signature')} />
            </RadioGroup>
          </FormControl>
        </Grid>
        {safelist?.type === 'tag' && (
          <Grid container size={{ xs: 12 }}>
            <Typography variant="h6">{t('information.tag')}</Typography>
            <Grid container spacing={1} width="100%">
              <Grid size={{ xs: 12, md: 6 }}>
                <FormControl fullWidth required>
                  <FormLabel id="tag-type-label">{t('tag.type.title')}</FormLabel>
                  <Autocomplete
                    disablePortal
                    aria-labelledby="tag-type-label"
                    options={possibleTags}
                    fullWidth
                    onChange={(_, value) => setSafelist({ ...safelist, tag: { ...safelist.tag, type: value } })}
                    clearIcon={false}
                    size="small"
                    renderInput={params => <TextField {...params} />}
                  />
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <FormControl fullWidth required>
                  <FormLabel id="tag-value-label">{t('tag.value.title')}</FormLabel>
                  <TextField
                    aria-labelledby="tag-value-label"
                    value={safelist?.tag?.value}
                    onChange={event =>
                      setSafelist({ ...safelist, tag: { ...safelist.tag, value: event.target.value } })
                    }
                    variant="outlined"
                    size="small"
                    fullWidth
                  />
                </FormControl>
              </Grid>
            </Grid>
          </Grid>
        )}
        {safelist?.type === 'signature' && (
          <Grid container size={{ xs: 12 }}>
            <Typography variant="h6">{t('information.signature')}</Typography>
            <Grid container spacing={1} width="100%">
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth required>
                  <FormLabel id="signature-label">{t('signature.name.title')}</FormLabel>
                  <TextField
                    aria-labelledby="signature-name-label"
                    value={safelist?.signature?.name}
                    onChange={event => setSafelist({ ...safelist, signature: { name: event.target.value } })}
                    variant="outlined"
                    size="small"
                    fullWidth
                  />
                </FormControl>
              </Grid>
            </Grid>
          </Grid>
        )}
        {safelist?.type === 'file' && (
          <>
            <Grid container size={{ xs: 12 }}>
              <Typography variant="h6">{t('file.prop')}</Typography>
              <Grid container spacing={1} width="100%" paddingLeft={theme.spacing(1)}>
                <Grid size={{ xs: 12 }}>
                  <FormLabel>{t('file.name')}</FormLabel>
                  <TextField
                    value={safelist?.file?.name[0]}
                    onChange={event =>
                      setSafelist({ ...safelist, file: { ...safelist.file, name: [event.target.value] } })
                    }
                    variant="outlined"
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormLabel>{t('file.type')}</FormLabel>
                  <Autocomplete
                    options={fileTypes}
                    fullWidth
                    onChange={(_, value) => setSafelist({ ...safelist, file: { ...safelist.file, type: value } })}
                    clearOnBlur
                    disableClearable
                    size="small"
                    freeSolo
                    renderInput={params => <TextField {...params} />}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormLabel>{t('file.size')}</FormLabel>
                  <TextField
                    type="number"
                    value={safelist?.file?.size}
                    onChange={event =>
                      setSafelist({ ...safelist, file: { ...safelist.file, size: parseInt(event.target.value) } })
                    }
                    variant="outlined"
                    size="small"
                    fullWidth
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid container size={{ xs: 12 }} paddingTop={theme.spacing(2)}>
              <Typography variant="h6">{t('file.hashes')}</Typography>
              <Grid container spacing={1} width="100%" paddingLeft={theme.spacing(1)}>
                {safelist?.type === 'file' &&
                  HASHES.map((hash, idx) => (
                    <Grid key={idx} size={{ xs: 12, md: 6 }}>
                      <FormLabel>{hash.toUpperCase()}</FormLabel>
                      <TextField
                        error={!!(safelist?.hashes[hash] && !safelist?.hashes[hash].match(HASH_MAP[hash]))}
                        value={safelist?.hashes[hash]}
                        onChange={event =>
                          setSafelist({ ...safelist, hashes: { ...safelist.hashes, [hash]: event.target.value } })
                        }
                        variant="outlined"
                        size="small"
                        fullWidth
                      />
                    </Grid>
                  ))}
              </Grid>
            </Grid>
          </>
        )}
        {safelist?.type && (
          <Grid container size={{ xs: 12 }} paddingTop={theme.spacing(2)}>
            <Typography variant="h6">{t('details')}</Typography>
            <Grid container spacing={1} width="100%">
              <Grid size={{ xs: 12, md: 9 }}>
                <FormControl fullWidth required>
                  <FormLabel id="reason-label">{t('reason.title')}</FormLabel>
                  <TextField
                    aria-labelledby="reason-label"
                    value={safelist.sources[0].reason}
                    onChange={event =>
                      setSafelist({ ...safelist, sources: [{ ...safelist.sources[0], reason: [event.target.value] }] })
                    }
                    variant="outlined"
                    size="small"
                    fullWidth
                    InputProps={{
                      endAdornment: (
                        <Classification
                          type="picker"
                          c12n={safelist.sources[0].classification}
                          setClassification={classification =>
                            setSafelist({
                              ...safelist,
                              sources: [{ ...safelist.sources[0], classification: classification }]
                            })
                          }
                        />
                      )
                      // TODO
                      // classes: {
                      //   adornedEnd: classes.endAdornment
                      // }
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <FormControl fullWidth>
                  <FormLabel id="expiry_ts-label">{t('expiry.title')}</FormLabel>
                  <DatePicker
                    aria-labelledby="expiry_ts-label"
                    date={safelist.expiry_ts}
                    setDate={date => setSafelist({ ...safelist, expiry_ts: date })}
                    type="input"
                    minDateTomorrow
                  />
                </FormControl>
              </Grid>
            </Grid>
          </Grid>
        )}
      </Grid>
    </PageFullWidth>
  ) : (
    <ForbiddenPage />
  );
});

ManageSafelistAddPage.displayName = 'ManageSafelistAddPage';

export const ManageSafelistAddRoute = createAppRoute({
  component: ManageSafelistAddPage,

  path: '/manage/safelist/add',

  ancestor: '/manage/safelists',
  shortname: () => ['app_route.manage_safelist_add.shortname', { ns: 'manageSafelistAdd' }],
  fullname: () => ['app_route.manage_safelist_add.fullname', { ns: 'manageSafelistAdd' }],
  shorticon: () => <BugReportOutlinedIcon />,
  fullicon: () => <BugReportOutlinedIcon />,

  forbidden: (_location, config) => !config.user.roles.includes('safelist_view')
});
