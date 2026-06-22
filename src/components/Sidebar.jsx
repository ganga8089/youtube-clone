import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  BottomNavigation,
  BottomNavigationAction,
} from '@mui/material';
import {
  Home as HomeIcon,
  Whatshot as TrendingIcon,
  Subscriptions as SubscriptionsIcon,
  WatchLater as WatchLaterIcon,
  ThumbUp as LikedIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';

const SIDEBAR_ITEMS = [
  { label: 'Home', icon: <HomeIcon />, path: '/' },
  { label: 'Trending', icon: <TrendingIcon />, path: '/trending' },
  { label: 'Subscriptions', icon: <SubscriptionsIcon />, path: '/subscriptions' },
  { label: 'Watch Later', icon: <WatchLaterIcon />, path: '/watch-later' },
  { label: 'Liked Videos', icon: <LikedIcon />, path: '/liked-videos' },
];

const Sidebar = ({ open }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Highlight state helpers
  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* 1. Desktop Sidebar */}
      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          width: open ? '240px' : '70px',
          minWidth: open ? '240px' : '70px',
          height: 'calc(100vh - 56px)',
          position: 'sticky',
          top: '56px',
          backgroundColor: '#0f0f0f',
          borderRight: '1px solid rgba(255, 255, 255, 0.1)',
          overflowY: 'auto',
          transition: 'width 0.2s ease-in-out, min-width 0.2s ease-in-out',
          zIndex: 10,
        }}
      >
        <List sx={{ px: 1, py: 2 }}>
          {SIDEBAR_ITEMS.map((item) => {
            const active = isActive(item.path);
            return (
              <ListItem key={item.label} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: '10px',
                    py: 1.5,
                    px: open ? 2 : 1.5,
                    justifyContent: open ? 'initial' : 'center',
                    backgroundColor: active ? 'rgba(255, 0, 0, 0.15)' : 'transparent',
                    color: active ? '#ff0000' : 'text.primary',
                    '&:hover': {
                      backgroundColor: active ? 'rgba(255, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: open ? '40px' : 'auto',
                      justifyContent: 'center',
                      color: active ? '#ff0000' : 'text.primary',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {open && (
                    <ListItemText
                      primary={item.label}
                      slotProps={{
                        primary: {
                          fontSize: '0.9rem',
                          fontWeight: active ? 600 : 400,
                        }
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* 2. Mobile/Tablet Bottom Navigation Bar */}
      <Paper
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          display: { xs: 'block', md: 'none' },
          zIndex: 1000,
          backgroundColor: 'rgba(15, 15, 15, 0.9)',
          backdropFilter: 'blur(8px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        }}
        elevation={3}
      >
        <BottomNavigation
          value={SIDEBAR_ITEMS.findIndex((item) => isActive(item.path))}
          onChange={(event, newValue) => {
            if (newValue >= 0 && newValue < SIDEBAR_ITEMS.length) {
              navigate(SIDEBAR_ITEMS[newValue].path);
            }
          }}
          showLabels
          sx={{
            backgroundColor: 'transparent',
            height: '60px',
            '& .Mui-selected': {
              color: '#ff0000 !important',
              '& .MuiSvgIcon-root': {
                color: '#ff0000',
              },
            },
          }}
        >
          {SIDEBAR_ITEMS.map((item) => (
            <BottomNavigationAction
              key={item.label}
              label={item.label}
              icon={item.icon}
              sx={{
                color: 'text.secondary',
                fontSize: '0.7rem',
                minWidth: 0,
                px: 0,
                py: 0.5,
              }}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </>
  );
};

export default Sidebar;
