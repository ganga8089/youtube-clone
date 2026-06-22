import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  InputBase,
  Box,
  Button,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  Typography,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  AccountCircle,
  Logout,
  YouTube as YouTubeIcon,
} from '@mui/icons-material';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import AuthModal from './AuthModal';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  
  // Auth modal state
  const [authOpen, setAuthOpen] = useState(false);
  
  // User menu state
  const [anchorEl, setAnchorEl] = useState(null);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSignOut = () => {
    logout();
    handleMenuClose();
    navigate('/');
  };

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          backgroundColor: '#0f0f0f',
          boxShadow: 'none',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 1, sm: 2 } }}>
          {/* Left: Logo & Toggle */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={onToggleSidebar}
              edge="start"
              sx={{ mr: 1, display: { xs: 'none', md: 'flex' } }}
            >
              <MenuIcon />
            </IconButton>
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: '#fff',
              }}
            >
              <YouTubeIcon sx={{ color: '#ff0000', fontSize: { xs: 28, sm: 32 }, mr: 0.5 }} />
              <Typography
                variant="h6"
                fontWeight="800"
                letterSpacing="-1px"
                sx={{
                  display: { xs: 'block', sm: 'block' },
                  fontSize: { xs: '1.1rem', sm: '1.3rem' },
                  fontFamily: 'Outfit',
                }}
              >
                YouTube
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.65rem',
                  alignSelf: 'flex-start',
                  mt: 0.5,
                  ml: 0.2,
                  color: 'text.secondary',
                  fontWeight: 600,
                }}
              >
                CLONE
              </Typography>
            </Box>
          </Box>

          {/* Middle: Search bar */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              display: 'flex',
              alignItems: 'center',
              width: { xs: '55%', sm: '500px' },
              backgroundColor: '#1f1f1f',
              borderRadius: '20px',
              border: '1px solid #3f3f3f',
              px: 1,
              mx: 1,
              transition: 'border-color 0.2s',
              '&:focus-within': {
                borderColor: '#ff0000',
              },
            }}
          >
            <InputBase
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{
                ml: 1,
                flex: 1,
                color: 'text.primary',
                fontSize: '0.95rem',
              }}
            />
            <IconButton type="submit" sx={{ p: 1, color: 'text.secondary' }} aria-label="search">
              <SearchIcon />
            </IconButton>
          </Box>

          {/* Right: Auth Profile */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {user ? (
              <>
                <Box
                  onClick={handleMenuOpen}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    '&:hover': { opacity: 0.8 },
                  }}
                >
                  <Avatar
                    src={user.avatarUrl}
                    alt={user.name}
                    sx={{
                      width: { xs: 32, sm: 36 },
                      height: { xs: 32, sm: 36 },
                      border: '2px solid #ff0000',
                    }}
                  />
                  <Typography
                    variant="body2"
                    fontWeight="500"
                    sx={{ ml: 1, display: { xs: 'none', sm: 'block' } }}
                  >
                    {user.name}
                  </Typography>
                </Box>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                  disableScrollLock
                  slotProps={{
                    paper: {
                      sx: {
                        backgroundColor: '#1f1f1f',
                        mt: 1,
                        minWidth: 150,
                      },
                    },
                  }}
                >
                  <MenuItem onClick={handleSignOut}>
                    <ListItemIcon>
                      <Logout fontSize="small" sx={{ color: 'text.secondary' }} />
                    </ListItemIcon>
                    Sign Out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => setAuthOpen(true)}
                startIcon={<AccountCircle />}
                sx={{
                  borderRadius: '20px',
                  borderColor: '#3f3f3f',
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  px: { xs: 1.5, sm: 2 },
                  py: { xs: 0.5, sm: 0.75 },
                  whiteSpace: 'nowrap',
                  '&:hover': {
                    borderColor: '#ff0000',
                    backgroundColor: 'rgba(255, 0, 0, 0.05)',
                  },
                }}
              >
                Sign In
              </Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
};

export default Navbar;
