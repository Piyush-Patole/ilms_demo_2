import React from 'react';
import { Box, Typography } from '@mui/material';

export default function BrandLogo({ height = 28, showTitle = true, srcs }) {
  const candidates = React.useMemo(() => (
    srcs && srcs.length ? srcs : [
      '/tcs-logo.png',
      '/tcs-logo.svg',
      '/tcs-logo.webp',
      '/tcs-logo.jpg',
      'tcs-logo.png',
      'tcs-logo.svg',
      'tcs-logo.webp',
      'tcs-logo.jpg',
      `/tcs-logo.png?v=${Date.now()}`,
      `/tcs-logo.svg?v=${Date.now()}`,
      `/tcs-logo.webp?v=${Date.now()}`,
    ]
  ), [srcs]);
  const [idx, setIdx] = React.useState(0);
  const [failedAll, setFailedAll] = React.useState(false);
  const onError = () => {
    if (idx < candidates.length - 1) setIdx(i => i + 1);
    else setFailedAll(true);
  };
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'nowrap' }}>
      {!failedAll ? (
        <Box component="img" src={candidates[idx]} alt="TCS" sx={{ height, width: 'auto' }} onError={onError} />
      ) : (
        <Box sx={{
          width: height,
          height,
          bgcolor: 'white',
          color: 'primary.main',
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          textTransform: 'lowercase',
        }}>
          tcs
        </Box>
      )}
      {showTitle && (
        <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700, letterSpacing: 0.3, whiteSpace: 'nowrap', maxWidth: '100%' }}>
          Integrated Logistic Management System
        </Typography>
      )}
    </Box>
  );
}
