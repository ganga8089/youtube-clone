import React from 'react';
import { Box, Grid, Skeleton, CircularProgress, LinearProgress } from '@mui/material';

// Slim Red progress bar for page loads
export const LinearLoader = () => (
  <Box sx={{ width: '100%', position: 'fixed', top: 0, left: 0, zIndex: 9999 }}>
    <LinearProgress color="error" sx={{ height: 3 }} />
  </Box>
);

// Standard spinner for details loading
export const CircularLoader = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', width: '100%' }}>
    <CircularProgress color="error" />
  </Box>
);

// Skeleton loader for video grid items
export const VideoSkeletonGrid = ({ count = 8 }) => {
  return (
    <Grid container spacing={2} sx={{ p: 2, width: '100%', m: 0 }}>
      {Array.from(new Array(count)).map((_, index) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
          <Box sx={{ width: '100%', my: 1 }}>
            {/* Thumbnail skeleton */}
            <Skeleton
              variant="rectangular"
              width="100%"
              sx={{
                aspectRatio: '16/9',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
              }}
            />
            {/* Metadata skeletons */}
            <Box sx={{ display: 'flex', mt: 1.5, alignItems: 'flex-start' }}>
              <Skeleton
                variant="circular"
                width={36}
                height={36}
                sx={{ mr: 1.5, flexShrink: 0, backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
              />
              <Box sx={{ width: '100%' }}>
                <Skeleton
                  width="90%"
                  height={20}
                  sx={{ mb: 1, backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                />
                <Skeleton
                  width="60%"
                  height={15}
                  sx={{ mb: 0.5, backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                />
                <Skeleton
                  width="40%"
                  height={15}
                  sx={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                />
              </Box>
            </Box>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
};
