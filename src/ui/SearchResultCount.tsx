import { Box, Tooltip } from '@mui/material';
import React from 'react';
import { useTranslation } from 'react-i18next';

type SearchResultCountProps = {
  count: number;
  max?: number;
  onTrackFullHits?: () => void;
  trackedHits?: number | null;
};

const SearchResultCount: React.FC<SearchResultCountProps> = ({
  count,
  max = 10000,
  onTrackFullHits,
  trackedHits = null
}) => {
  const { t } = useTranslation();

  const formattedNumber = (x: number) => x.toString().replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ' ');
  const canTrackFullHits =
    !!onTrackFullHits && (trackedHits === null ? count === max : trackedHits < 10000000 && count === trackedHits);

  if (canTrackFullHits) {
    return (
      <Tooltip title={t('full_count')}>
        <Box component="span" style={{ cursor: 'pointer', wordSpacing: '-2px' }} onClick={onTrackFullHits}>
          {count ? formattedNumber(count) : 0}+&nbsp;&nbsp;
        </Box>
      </Tooltip>
    );
  }

  return <span style={{ wordSpacing: '-2px' }}>{count ? formattedNumber(count) : 0}&nbsp;&nbsp;</span>;
};

export default SearchResultCount;
