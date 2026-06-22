import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box,
  Grid,
  Typography,
  Avatar,
  Button,
  Divider,
  Paper,
  TextField,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  ThumbUp as ThumbUpIcon,
  ThumbUpOutlined as ThumbUpOutlinedIcon,
  WatchLater as WatchLaterIcon,
  WatchLaterOutlined as WatchLaterOutlinedIcon,
  Share as ShareIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useApp } from '../context/AppContext';
import { fetchVideoDetails, fetchChannelDetails, fetchRelatedVideos } from '../services/youtube';
import { CircularLoader } from '../components/Loader';
import VideoCard from '../components/VideoCard';
import { formatViews, formatRelativeDate } from '../utils/formatters';
import AuthModal from '../components/AuthModal';

const Watch = () => {
  const { id } = useParams();
  const {
    user,
    toggleLike,
    isLiked,
    toggleWatchLater,
    isWatchLater,
    toggleSubscribe,
    isSubscribed,
    getVideoComments,
    addComment,
  } = useApp();

  const [video, setVideo] = useState(null);
  const [channel, setChannel] = useState(null);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRelated, setLoadingRelated] = useState(true);
  const [error, setError] = useState(null);
  
  // UI states
  const [descExpanded, setDescExpanded] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    const loadVideoAndChannel = async () => {
      setLoading(true);
      setError(null);
      setDescExpanded(false);
      try {
        // Fetch core video details
        const videoData = await fetchVideoDetails(id);
        setVideo(videoData);

        // Fetch channel info and related videos in parallel using video metadata
        const channelId = videoData.snippet?.channelId;
        const videoTitle = videoData.snippet?.title;

        const [channelData, relatedData] = await Promise.all([
          fetchChannelDetails(channelId).catch((err) => {
            console.error('Failed to load channel details:', err);
            return null;
          }),
          fetchRelatedVideos(id, videoTitle).catch((err) => {
            console.error('Failed to load related videos:', err);
            return [];
          }),
        ]);

        setChannel(channelData);
        setRelatedVideos(relatedData);
      } catch (err) {
        console.error(err);
        if (err.message === 'API_KEY_MISSING') {
          setError('API_KEY_MISSING');
        } else {
          setError(err.message || 'Failed to load video details.');
        }
      } finally {
        setLoading(false);
        setLoadingRelated(false);
      }
    };

    loadVideoAndChannel();
  }, [id]);

  const handleShareClick = () => {
    const videoUrl = `${window.location.origin}/video/${id}`;
    navigator.clipboard.writeText(videoUrl)
      .then(() => {
        setSnackbarOpen(true);
      })
      .catch((err) => console.error('Failed to copy link:', err));
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (commentText.trim()) {
      addComment(id, commentText.trim());
      setCommentText('');
    }
  };

  const handleCommentInputClick = () => {
    if (!user) {
      setAuthOpen(true);
    }
  };

  if (loading) {
    return <CircularLoader />;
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
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            To view this video details page, you must provide your YouTube Data API v3 key in a <strong>.env</strong> file.
          </Typography>
        </Paper>
      </Box>
    );
  }

  if (error || !video) {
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
            Failed to Load Video
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {error || 'The requested video could not be found.'}
          </Typography>
        </Paper>
      </Box>
    );
  }

  const { snippet, statistics } = video;
  const liked = isLiked(id);
  const inWatchLater = isWatchLater(id);
  const subscribed = channel ? isSubscribed(channel.id) : false;
  const commentsList = getVideoComments(id);
  
  const videoViews = statistics?.viewCount ? parseInt(statistics.viewCount, 10).toLocaleString() : '0';
  const pubDate = snippet?.publishedAt ? new Date(snippet.publishedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }) : '';

  // Subscriber count formatting helper
  const formatSubCount = (subCountStr) => {
    const subs = parseInt(subCountStr, 10);
    if (isNaN(subs)) return '';
    if (subs >= 1e6) return `${(subs / 1e6).toFixed(1)}M subscribers`;
    if (subs >= 1e3) return `${(subs / 1e3).toFixed(1)}K subscribers`;
    return `${subs} subscribers`;
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, pb: { xs: '80px', md: 3 } }}>
      <Grid container spacing={3}>
        {/* Left Column: Player, Description, Comments */}
        <Grid item xs={12} lg={8.5}>
          {/* Official YouTube Embed Player */}
          <Box
            sx={{
              width: '100%',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
              backgroundColor: '#000',
              mb: 2,
            }}
          >
            <iframe
              width="100%"
              style={{ aspectRatio: '16/9', border: 'none', display: 'block' }}
              src={`https://www.youtube.com/embed/${id}?autoplay=1`}
              title={snippet?.title || 'YouTube Player'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            ></iframe>
          </Box>

          {/* Video Title */}
          <Typography
            variant="h5"
            fontWeight="bold"
            sx={{
              fontSize: { xs: '1.2rem', sm: '1.5rem' },
              lineHeight: 1.3,
              mb: 1.5,
            }}
            dangerouslySetInnerHTML={{ __html: snippet?.title || '' }}
          />

          {/* Channel Bar & Social Actions */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 2,
              mb: 2,
            }}
          >
            {/* Channel Details */}
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar
                src={
                  channel?.snippet?.thumbnails?.default?.url ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(snippet?.channelTitle || '')}`
                }
                alt={snippet?.channelTitle}
                sx={{ width: 40, height: 40, mr: 1.5, border: '1px solid rgba(255,255,255,0.1)' }}
              />
              <Box sx={{ mr: 2 }}>
                <Typography variant="subtitle1" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
                  {snippet?.channelTitle}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {channel?.statistics?.subscriberCount
                    ? formatSubCount(channel.statistics.subscriberCount)
                    : 'Verified Channel'}
                </Typography>
              </Box>

              {/* Subscribe button */}
              <Button
                variant={subscribed ? 'outlined' : 'contained'}
                color={subscribed ? 'inherit' : 'error'}
                onClick={() =>
                  toggleSubscribe({
                    channelId: snippet.channelId,
                    channelTitle: snippet.channelTitle,
                    channelThumbnail: channel?.snippet?.thumbnails?.default?.url || '',
                  })
                }
                sx={{
                  borderRadius: '20px',
                  px: 2.5,
                  fontSize: '0.85rem',
                  fontWeight: 'bold',
                  borderColor: subscribed ? '#3f3f3f' : 'transparent',
                  color: subscribed ? 'text.primary' : '#fff',
                  backgroundColor: subscribed ? 'rgba(255,255,255,0.05)' : '#ff0000',
                  '&:hover': {
                    backgroundColor: subscribed ? 'rgba(255,255,255,0.1)' : '#cc0000',
                    borderColor: subscribed ? 'text.primary' : 'transparent',
                  },
                }}
              >
                {subscribed ? 'Subscribed' : 'Subscribe'}
              </Button>
            </Box>

            {/* Action buttons */}
            <Box sx={{ display: 'flex', gap: 1, alignSelf: { xs: 'stretch', sm: 'auto' }, justifyContent: 'flex-start' }}>
              <Button
                variant="outlined"
                color="inherit"
                startIcon={liked ? <ThumbUpIcon color="error" /> : <ThumbUpOutlinedIcon />}
                onClick={() => toggleLike(video)}
                sx={{
                  borderRadius: '20px',
                  borderColor: '#3f3f3f',
                  backgroundColor: liked ? 'rgba(255, 0, 0, 0.05)' : 'transparent',
                  color: liked ? '#ff0000' : 'text.primary',
                  flex: 1,
                  px: 2.5,
                  '&:hover': {
                    borderColor: '#ff0000',
                    backgroundColor: liked ? 'rgba(255, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                  },
                }}
              >
                {liked ? 'Liked' : 'Like'}
              </Button>

              <Button
                variant="outlined"
                color="inherit"
                startIcon={inWatchLater ? <WatchLaterIcon color="error" /> : <WatchLaterOutlinedIcon />}
                onClick={() => toggleWatchLater(video)}
                sx={{
                  borderRadius: '20px',
                  borderColor: '#3f3f3f',
                  backgroundColor: inWatchLater ? 'rgba(255, 0, 0, 0.05)' : 'transparent',
                  color: inWatchLater ? '#ff0000' : 'text.primary',
                  flex: 1,
                  px: 2.5,
                  '&:hover': {
                    borderColor: '#ff0000',
                    backgroundColor: inWatchLater ? 'rgba(255, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                  },
                }}
              >
                {inWatchLater ? 'Watch Later' : 'Save'}
              </Button>

              <Button
                variant="outlined"
                color="inherit"
                startIcon={<ShareIcon />}
                onClick={handleShareClick}
                sx={{
                  borderRadius: '20px',
                  borderColor: '#3f3f3f',
                  flex: 1,
                  px: 2.5,
                  '&:hover': {
                    borderColor: 'text.primary',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  },
                }}
              >
                Share
              </Button>
            </Box>
          </Box>

          {/* Description Box */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              backgroundColor: '#1f1f1f',
              borderRadius: '12px',
              mb: 3,
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: '#272727',
              },
            }}
            onClick={() => setDescExpanded(!descExpanded)}
          >
            <Box sx={{ display: 'flex', gap: 1.5, mb: 1 }}>
              <Typography variant="subtitle2" fontWeight="bold">
                {videoViews} views
              </Typography>
              <Typography variant="subtitle2" fontWeight="bold">
                {pubDate}
              </Typography>
            </Box>
            
            <Typography
              variant="body2"
              sx={{
                whiteSpace: 'pre-wrap',
                display: descExpanded ? 'block' : '-webkit-box',
                WebkitLineClamp: descExpanded ? 'none' : 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                lineHeight: 1.5,
              }}
            >
              {snippet?.description || 'No description provided.'}
            </Typography>

            <Typography
              variant="body2"
              fontWeight="bold"
              sx={{ mt: 1, display: 'inline-block', color: 'text.primary' }}
            >
              {descExpanded ? 'Show less' : '...more'}
            </Typography>
          </Paper>

          {/* Comments Section */}
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
              {commentsList.length} Comments
            </Typography>

            {/* Comment Form */}
            <Box component="form" onSubmit={handleCommentSubmit} sx={{ display: 'flex', gap: 2, mb: 3.5 }}>
              <Avatar
                src={user?.avatarUrl}
                sx={{ width: 40, height: 40, backgroundColor: '#3e3e3e' }}
              />
              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <TextField
                  placeholder="Add a comment..."
                  variant="standard"
                  fullWidth
                  multiline
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onClick={handleCommentInputClick}
                  slotProps={{
                    input: {
                      sx: { color: 'text.primary', fontSize: '0.95rem' }
                    }
                  }}
                />
                {commentText.trim() && (
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 0.5 }}>
                    <Button onClick={() => setCommentText('')} color="inherit" size="small">
                      Cancel
                    </Button>
                    <Button type="submit" variant="contained" color="error" size="small">
                      Comment
                    </Button>
                  </Box>
                )}
              </Box>
            </Box>

            {/* Comments List */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {commentsList.map((comment) => (
                <Box key={comment.id} sx={{ display: 'flex', gap: 2 }}>
                  <Avatar
                    src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(comment.userName)}`}
                    alt={comment.userName}
                    sx={{ width: 36, height: 36, backgroundColor: '#3e3e3e' }}
                  />
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography variant="subtitle2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                        {comment.userName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {comment.timestamp}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.primary" sx={{ fontSize: '0.9rem', lineHeight: 1.4 }}>
                      {comment.text}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Grid>

        {/* Right Column: Related Videos Sidebar */}
        <Grid item xs={12} lg={3.5}>
          <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
            Recommended
          </Typography>

          {loadingRelated ? (
            <CircularLoader />
          ) : relatedVideos.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No recommendations available.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {relatedVideos.map((recVideo) => (
                <VideoCard
                  key={recVideo.id?.videoId || recVideo.id}
                  video={recVideo}
                  layout="grid" // Shows clean stacked style cards in sidebar list
                />
              ))}
            </Box>
          )}
        </Grid>
      </Grid>

      {/* Share Toast Notification */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity="success" sx={{ width: '100%' }}>
          Link copied to clipboard!
        </Alert>
      </Snackbar>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </Box>
  );
};

export default Watch;
