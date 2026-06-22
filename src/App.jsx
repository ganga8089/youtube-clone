import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import theme from './theme';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Home from './pages/Home';
import Trending from './pages/Trending';
import Search from './pages/Search';
import Watch from './pages/Watch';
import Subscriptions from './pages/Subscriptions';
import WatchLater from './pages/WatchLater';
import LikedVideos from './pages/LikedVideos';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <AppProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'background.default' }}>
            {/* Header Navbar */}
            <Navbar onToggleSidebar={handleToggleSidebar} />

            {/* Main Application Body */}
            <Box sx={{ display: 'flex', flex: 1, position: 'relative' }}>
              {/* Collapsible Sidebar */}
              <Sidebar open={sidebarOpen} />

              {/* Dynamic Pages Content */}
              <Box
                component="main"
                sx={{
                  flexGrow: 1,
                  minWidth: 0,
                  height: 'calc(100vh - 56px)',
                  overflowY: 'auto',
                  backgroundColor: 'background.default',
                }}
              >
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/trending" element={<Trending />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/video/:id" element={<Watch />} />
                  <Route path="/subscriptions" element={<Subscriptions />} />
                  <Route path="/watch-later" element={<WatchLater />} />
                  <Route path="/liked-videos" element={<LikedVideos />} />
                </Routes>
              </Box>
            </Box>
          </Box>
        </Router>
      </ThemeProvider>
    </AppProvider>
  );
}

export default App;
