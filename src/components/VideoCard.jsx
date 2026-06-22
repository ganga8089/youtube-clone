import React from 'react';
import { Box, Card, CardContent, CardMedia, Typography, Avatar } from '@mui/material';
import { Link } from 'react-router-dom';
import { formatDuration, formatViews, formatRelativeDate } from '../utils/formatters';

const VideoCard = ({ video, layout = 'grid' }) => {
  if (!video) return null;

  // Extracted details
  const videoId = video.id?.videoId || video.id;
  const { snippet, statistics, contentDetails } = video;
  const title = snippet?.title || 'No Title';
  const channelTitle = snippet?.channelTitle || 'Unknown Channel';
  const thumbnail = snippet?.thumbnails?.medium?.url || snippet?.thumbnails?.high?.url || '';
  const views = statistics?.viewCount ? formatViews(statistics.viewCount) : '';
  const date = snippet?.publishedAt ? formatRelativeDate(snippet.publishedAt) : '';
  const duration = contentDetails?.duration ? formatDuration(contentDetails.duration) : '';
  const description = snippet?.description || '';
  
  // Consistent seed for channel avatar
  const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(channelTitle)}`;

  if (layout === 'list') {
    return (
      <Card
        component={Link}
        to={`/video/${videoId}`}
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          backgroundColor: 'transparent',
          backgroundImage: 'none',
          boxShadow: 'none',
          cursor: 'pointer',
          borderRadius: 0,
          mb: 3,
          width: '100%',
          textDecoration: 'none',
          '&:hover': {
            '& .video-title': { color: '#ff0000' },
          },
        }}
      >
        {/* Thumbnail on left */}
        <Box
          sx={{
            position: 'relative',
            width: { xs: '100%', sm: '360px' },
            minWidth: { sm: '360px' },
            aspectRatio: '16/9',
            borderRadius: '12px',
            overflow: 'hidden',
            backgroundColor: '#1a1a1a',
            mr: { sm: 2 },
            mb: { xs: 1, sm: 0 },
          }}
        >
          <CardMedia
            component="img"
            image={thumbnail}
            alt={title}
            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {duration && (
            <Typography
              variant="caption"
              sx={{
                position: 'absolute',
                bottom: 8,
                right: 8,
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                color: '#fff',
                padding: '2px 4px',
                borderRadius: '4px',
                fontWeight: 600,
                fontSize: '0.75rem',
              }}
            >
              {duration}
            </Typography>
          )}
        </Box>

        {/* Text on right */}
        <CardContent sx={{ flex: 1, p: '0 !important', display: 'flex', flexDirection: 'column' }}>
          <Typography
            className="video-title"
            variant="h6"
            sx={{
              fontSize: '1.1rem',
              fontWeight: 500,
              lineHeight: 1.3,
              color: 'text.primary',
              mb: 0.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              transition: 'color 0.2s',
            }}
            dangerouslySetInnerHTML={{ __html: title }}
          />
          
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5 }}>
            {views ? `${views} • ` : ''}{date}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Avatar
              src={avatarUrl}
              alt={channelTitle}
              sx={{ width: 24, height: 24, mr: 1, backgroundColor: '#3e3e3e' }}
            />
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              {channelTitle}
            </Typography>
          </Box>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: { xs: 'none', md: '-webkit-box' },
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontSize: '0.8rem',
            }}
          >
            {description}
          </Typography>
        </CardContent>
      </Card>
    );
  }

  // Default Grid Layout
  return (
    <Card
      component={Link}
      to={`/video/${videoId}`}
      sx={{
        height: '100%',
        backgroundColor: 'transparent',
        backgroundImage: 'none',
        boxShadow: 'none',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        textDecoration: 'none',
        '&:hover': {
          transform: 'translateY(-2px)',
          transition: 'transform 0.2s ease-in-out',
          '& .video-title': { color: '#ff0000' },
        },
      }}
    >
      {/* Thumbnail */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16/9',
          borderRadius: '12px',
          overflow: 'hidden',
          backgroundColor: '#1a1a1a',
          mb: 1.5,
        }}
      >
        <CardMedia
          component="img"
          image={thumbnail}
          alt={title}
          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {duration && (
          <Typography
            variant="caption"
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              color: '#fff',
              padding: '2px 4px',
              borderRadius: '4px',
              fontWeight: 600,
              fontSize: '0.75rem',
            }}
          >
            {duration}
          </Typography>
        )}
      </Box>

      {/* Details */}
      <Box sx={{ display: 'flex', p: 0 }}>
        <Avatar
          src={avatarUrl}
          alt={channelTitle}
          sx={{ width: 36, height: 36, mr: 1.5, mt: 0.5, backgroundColor: '#3e3e3e' }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            className="video-title"
            variant="subtitle1"
            sx={{
              fontSize: '0.95rem',
              fontWeight: 500,
              lineHeight: 1.3,
              color: 'text.primary',
              mb: 0.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              transition: 'color 0.2s',
            }}
            dangerouslySetInnerHTML={{ __html: title }}
          />
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              '&:hover': { color: 'text.primary' },
            }}
          >
            {channelTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {views ? `${views} • ` : ''}{date}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
};

export default VideoCard;
