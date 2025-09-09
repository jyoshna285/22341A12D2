/**
 * Main App Component
 * 
 * Root component that sets up routing, theme, and global layout
 * for the URL Shortener application.
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  ThemeProvider, 
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  Chip
} from '@mui/material';
import {
  Link as LinkIcon,
  Analytics as AnalyticsIcon,
  Home as HomeIcon
} from '@mui/icons-material';

// Page imports
import ShortenerPage from './pages/ShortenerPage';
import StatsPage from './pages/StatsPage';
import RedirectPage from './pages/RedirectPage';

// Create Material UI theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#9c27b0',
    },
    success: {
      main: '#2e7d32',
    },
    warning: {
      main: '#ed6c02',
    },
    error: {
      main: '#d32f2f',
    },
  },
  typography: {
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 600,
    },
    h3: {
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

/**
 * Navigation component
 */
const Navigation = () => {
  const location = useLocation();

  // Don't show navigation on redirect pages (shortcode routes)
  const isRedirectPage = location.pathname !== '/' && location.pathname !== '/stats';

  if (isRedirectPage) {
    return null;
  }

  return (
    <AppBar position="static" sx={{ mb: 2 }}>
      <Container maxWidth="lg">
        <Toolbar sx={{ px: 0 }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            <LinkIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            URL Shortener
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              color="inherit"
              component={Link}
              to="/"
              startIcon={<HomeIcon />}
              variant={location.pathname === '/' ? 'outlined' : 'text'}
              sx={{ 
                color: 'inherit',
                borderColor: 'rgba(255, 255, 255, 0.5)',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
            >
              Shorten
            </Button>
            <Button
              color="inherit"
              component={Link}
              to="/stats"
              startIcon={<AnalyticsIcon />}
              variant={location.pathname === '/stats' ? 'outlined' : 'text'}
              sx={{ 
                color: 'inherit',
                borderColor: 'rgba(255, 255, 255, 0.5)',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
            >
              Statistics
            </Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

/**
 * Footer component
 */
const Footer = () => {
  const location = useLocation();
  
  // Don't show footer on redirect pages
  const isRedirectPage = location.pathname !== '/' && location.pathname !== '/stats';

  if (isRedirectPage) {
    return null;
  }

  return (
    <Box 
      component="footer" 
      sx={{ 
        mt: 'auto',
        py: 3,
        px: 2,
        backgroundColor: 'grey.100',
        textAlign: 'center'
      }}
    >
      <Container maxWidth="lg">
        <Typography variant="body2" color="text.secondary" gutterBottom>
          URL Shortener Application
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Chip label="React" size="small" variant="outlined" />
          <Chip label="Material UI" size="small" variant="outlined" />
          <Chip label="Client-side Storage" size="small" variant="outlined" />
          <Chip label="Responsive Design" size="small" variant="outlined" />
        </Box>
      </Container>
    </Box>
  );
};

/**
 * Main App component
 */
const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ 
          minHeight: '100vh', 
          display: 'flex', 
          flexDirection: 'column',
          backgroundColor: 'grey.50'
        }}>
          <Navigation />
          
          <Box sx={{ flex: 1 }}>
            <Routes>
              {/* Main shortener page */}
              <Route path="/" element={<ShortenerPage />} />
              
              {/* Statistics page */}
              <Route path="/stats" element={<StatsPage />} />
              
              {/* Redirect handler for shortcodes */}
              <Route path="/:shortcode" element={<RedirectPage />} />
            </Routes>
          </Box>
          
          <Footer />
        </Box>
      </Router>
    </ThemeProvider>
  );
};

export default App;