import React, { useState } from 'react';
import { Box, Grid, Typography, Button, Paper } from '@mui/material';
import { WatchLater as WatchLaterIcon, AccountCircle, Home as HomeIcon } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import VideoCard from '../components/VideoCard';
import AuthModal from '../components/AuthModal';

const WatchLater = () => {
  const { user, watchLater } = useApp();
  const [authOpen, setAuthOpen] = useState(false);

  if (!user) {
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
          <WatchLaterIcon sx={{ fontSize: 60, color: '#ff0000', mb: 2 }} />
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Watch Later Playlist
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Sign in to save videos and watch them later.
          </Typography>
          <Button
            variant="contained"
            color="error"
            size="large"
            startIcon={<AccountCircle />}
            onClick={() => setAuthOpen(true)}
          >
            Sign In Now
          </Button>
          <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
        </Paper>
      </Box>
    );
  }

  if (watchLater.length === 0) {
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
          <WatchLaterIcon sx={{ fontSize: 60, color: 'grey', mb: 2 }} />
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Your Playlist is Empty
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Save videos to watch them later by clicking the "Save" button on watch pages.
          </Typography>
          <Button
            component={Link}
            to="/"
            variant="contained"
            color="error"
            startIcon={<HomeIcon />}
          >
            Explore Videos
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, pb: { xs: '80px', md: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <WatchLaterIcon sx={{ color: '#ff0000', fontSize: 32, mr: 1 }} />
        <Typography variant="h5" fontWeight="bold">
          Watch Later
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ ml: 1.5, mt: 0.5 }}>
          ({watchLater.length} {watchLater.length === 1 ? 'video' : 'videos'})
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {watchLater.map((video) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={video.id?.videoId || video.id}>
            <VideoCard video={video} layout="grid" />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default WatchLater;
