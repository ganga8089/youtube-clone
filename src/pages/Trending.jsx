import React, { useState, useEffect } from 'react';
import { Box, Grid, Typography, Button, Paper } from '@mui/material';
import { fetchTrendingVideos } from '../services/youtube';
import VideoCard from '../components/VideoCard';
import { VideoSkeletonGrid } from '../components/Loader';
import { Whatshot as TrendingIcon, Warning as WarningIcon, Refresh as RefreshIcon } from '@mui/icons-material';

const Trending = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadTrending = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTrendingVideos();
      setVideos(data);
    } catch (err) {
      console.error(err);
      if (err.message === 'API_KEY_MISSING') {
        setError('API_KEY_MISSING');
      } else {
        setError(err.message || 'Failed to load trending feed.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrending();
  }, []);

  const handleRetry = () => {
    loadTrending();
  };

  if (error === 'API_KEY_MISSING') {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <Paper
          elevation={3}
          sx={{
            p: 4,
            maxWidth: 550,
            textAlign: 'center',
            backgroundColor: '#1f1f1f',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <WarningIcon sx={{ fontSize: 60, color: '#ff0000', mb: 2 }} />
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            YouTube API Key Missing
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            To run this application, you must provide your YouTube Data API v3 key in a <strong>.env</strong> file.
          </Typography>
          <Button variant="contained" color="error" size="large" onClick={handleRetry} startIcon={<RefreshIcon />}>
            Retry Verification
          </Button>
        </Paper>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <Paper
          elevation={3}
          sx={{
            p: 4,
            maxWidth: 500,
            textAlign: 'center',
            backgroundColor: '#1f1f1f',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <WarningIcon sx={{ fontSize: 60, color: 'orange', mb: 2 }} />
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            API Connection Error
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {error}
          </Typography>
          <Button variant="contained" color="inherit" onClick={handleRetry} startIcon={<RefreshIcon />}>
            Retry Request
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, p: { xs: 1.5, sm: 3 }, pb: { xs: '80px', md: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <TrendingIcon sx={{ color: '#ff0000', fontSize: 32, mr: 1 }} />
        <Typography variant="h5" fontWeight="bold">
          Trending Videos
        </Typography>
      </Box>

      {loading ? (
        <VideoSkeletonGrid count={12} />
      ) : videos.length === 0 ? (
        <Box sx={{ py: 10, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No trending videos found.
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {videos.map((video) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={video.id?.videoId || video.id}>
              <VideoCard video={video} layout="grid" />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Trending;
