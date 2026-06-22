import React, { useState, useEffect } from 'react';
import { Box, Grid, Typography, Avatar, Button, Paper, Card, CardContent } from '@mui/material';
import { Subscriptions as SubIcon, AccountCircle, Warning as WarningIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { useApp } from '../context/AppContext';
import { searchVideos } from '../services/youtube';
import VideoCard from '../components/VideoCard';
import { VideoSkeletonGrid } from '../components/Loader';
import AuthModal from '../components/AuthModal';

const Subscriptions = () => {
  const { user, subscriptions } = useApp();
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [channelVideos, setChannelVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);

  // Load first channel's videos by default if subscriptions change
  useEffect(() => {
    if (subscriptions.length > 0) {
      if (!selectedChannel || !subscriptions.some(c => c.channelId === selectedChannel.channelId)) {
        setSelectedChannel(subscriptions[0]);
      }
    } else {
      setSelectedChannel(null);
      setChannelVideos([]);
    }
  }, [subscriptions]);

  // Fetch videos for the selected channel
  useEffect(() => {
    const fetchRecentChannelVideos = async () => {
      if (!selectedChannel) return;
      setLoading(true);
      setError(null);
      try {
        const data = await searchVideos(selectedChannel.channelTitle);
        setChannelVideos(data);
      } catch (err) {
        console.error(err);
        if (err.message === 'API_KEY_MISSING') {
          setError('API_KEY_MISSING');
        } else {
          setError('Failed to load channel videos.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRecentChannelVideos();
  }, [selectedChannel]);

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
          <SubIcon sx={{ fontSize: 60, color: '#ff0000', mb: 2 }} />
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Subscriptions Library
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Sign in to subscribe to channels and track their latest uploads.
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

  if (subscriptions.length === 0) {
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
          <SubIcon sx={{ fontSize: 60, color: 'grey', mb: 2 }} />
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            No Subscriptions Yet
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Go to any video watch page, and click the Subscribe button to see updates here.
          </Typography>
        </Paper>
      </Box>
    );
  }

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
          <Typography variant="body1" color="text.secondary">
            You must provide your YouTube Data API v3 key in a <strong>.env</strong> file to fetch subscriber video feeds.
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, pb: { xs: '80px', md: 3 } }}>
      {/* Channels row list */}
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 2.5 }}>
        Subscribed Channels
      </Typography>
      
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          overflowX: 'auto',
          pb: 2,
          mb: 3,
          '&::-webkit-scrollbar': { height: '6px' },
        }}
      >
        {subscriptions.map((channel) => {
          const isSelected = selectedChannel?.channelId === channel.channelId;
          const avatarUrl = channel.channelThumbnail || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(channel.channelTitle)}`;
          return (
            <Card
              key={channel.channelId}
              onClick={() => setSelectedChannel(channel)}
              sx={{
                minWidth: 140,
                backgroundColor: isSelected ? 'rgba(255, 0, 0, 0.1)' : '#1f1f1f',
                cursor: 'pointer',
                borderRadius: '12px',
                border: isSelected ? '1px solid #ff0000' : '1px solid rgba(255, 255, 255, 0.05)',
                '&:hover': {
                  backgroundColor: isSelected ? 'rgba(255, 0, 0, 0.15)' : '#272727',
                },
              }}
            >
              <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2, '&:last-child': { pb: 2 } }}>
                <Avatar
                  src={avatarUrl}
                  alt={channel.channelTitle}
                  sx={{ width: 50, height: 50, mb: 1, border: '1px solid rgba(255,255,255,0.1)' }}
                />
                <Typography variant="body2" fontWeight="bold" align="center" noWrap sx={{ width: '100%' }}>
                  {channel.channelTitle}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {/* Videos feed of the selected channel */}
      {selectedChannel && (
        <>
          <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
            Recent uploads from <span style={{ color: '#ff0000' }}>{selectedChannel.channelTitle}</span>
          </Typography>

          {loading ? (
            <VideoSkeletonGrid count={8} />
          ) : channelVideos.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No recent videos found.
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {channelVideos.map((video) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={video.id?.videoId || video.id}>
                  <VideoCard video={video} layout="grid" />
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}
    </Box>
  );
};

export default Subscriptions;
