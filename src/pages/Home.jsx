import React, { useState, useEffect } from 'react';
import { Box, Grid, Typography, Chip, Button, Paper } from '@mui/material';
import { fetchTrendingVideos, searchVideos } from '../services/youtube';
import VideoCard from '../components/VideoCard';
import { VideoSkeletonGrid } from '../components/Loader';
import { Warning as WarningIcon, Refresh as RefreshIcon } from '@mui/icons-material';

const CATEGORIES = ['All', 'Coding', 'Music', 'React JS', 'Gaming', 'Lo-Fi Beats', 'Web Design', 'Gadgets', 'Trending'];

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const loadFeed = async (category) => {
    setLoading(true);
    setError(null);
    try {
      let data;
      if (category === 'All' || category === 'Trending') {
        data = await fetchTrendingVideos();
      } else {
        data = await searchVideos(category);
      }
      setVideos(data);
    } catch (err) {
      console.error(err);
      if (err.message === 'API_KEY_MISSING') {
        setError('API_KEY_MISSING');
      } else {
        setError(err.message || 'An error occurred while loading videos. Please check your network or try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed(selectedCategory);
  }, [selectedCategory]);

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
  };

  const handleRetry = () => {
    loadFeed(selectedCategory);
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
            To run this application, you must provide your YouTube Data API v3 key.
          </Typography>
          <Box sx={{ textAlign: 'left', mb: 3, p: 2, backgroundColor: '#0f0f0f', borderRadius: '8px' }}>
            <Typography variant="subtitle2" color="error" fontWeight="bold" gutterBottom>
              Setup Instructions:
            </Typography>
            <Typography variant="body2" color="text.secondary" component="div">
              1. Create a file named <strong>.env</strong> in the project root directory.<br />
              2. Add the following line to the file:<br />
              <code style={{ display: 'block', margin: '8px 0', padding: '4px', backgroundColor: '#1a1a1a', borderRadius: '4px', color: '#ff0000' }}>
                VITE_YOUTUBE_API_KEY=YOUR_ACTUAL_YOUTUBE_API_KEY
              </code>
              3. Restart the development server (<code>npm run dev</code>).
            </Typography>
          </Box>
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
      {/* Category List */}
      <Box
        sx={{
          display: 'flex',
          gap: 1,
          overflowX: 'auto',
          pb: 2.5,
          mb: 1.5,
          '&::-webkit-scrollbar': { display: 'none' }, // Hide scrollbar for category row
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
        }}
      >
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            onClick={() => handleCategoryClick(cat)}
            sx={{
              backgroundColor: selectedCategory === cat ? '#f1f1f1' : '#1f1f1f',
              color: selectedCategory === cat ? '#0f0f0f' : '#f1f1f1',
              fontWeight: 500,
              fontSize: '0.85rem',
              '&:hover': {
                backgroundColor: selectedCategory === cat ? '#fff' : '#2d2d2d',
              },
            }}
          />
        ))}
      </Box>

      {/* Video Grid Feed */}
      {loading ? (
        <VideoSkeletonGrid count={12} />
      ) : videos.length === 0 ? (
        <Box sx={{ py: 10, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No videos found for this category.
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

export default Home;
