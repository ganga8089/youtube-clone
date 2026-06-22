import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Container } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { searchVideos } from '../services/youtube';
import VideoCard from '../components/VideoCard';
import { CircularLoader } from '../components/Loader';
import { Warning as WarningIcon, Refresh as RefreshIcon } from '@mui/icons-material';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSearchResults = async () => {
    if (!query) return;
    setLoading(true);
    setError(null);
    try {
      const data = await searchVideos(query);
      setVideos(data);
    } catch (err) {
      console.error(err);
      if (err.message === 'API_KEY_MISSING') {
        setError('API_KEY_MISSING');
      } else {
        setError(err.message || 'An error occurred during search. Please check your network or try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSearchResults();
  }, [query]);

  const handleRetry = () => {
    loadSearchResults();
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
            To run this search, you must provide your YouTube Data API v3 key in a <strong>.env</strong> file.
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
    <Container maxWidth="lg" sx={{ p: { xs: 1.5, sm: 3 }, pb: { xs: '80px', md: 3 } }}>
      <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
        Search results for: <span style={{ color: '#ff0000' }}>"{query}"</span>
      </Typography>

      {loading ? (
        <CircularLoader />
      ) : videos.length === 0 ? (
        <Box sx={{ py: 10, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No videos found. Try search with different keywords.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          {videos.map((video) => (
            <VideoCard key={video.id?.videoId || video.id} video={video} layout="list" />
          ))}
        </Box>
      )}
    </Container>
  );
};

export default Search;
