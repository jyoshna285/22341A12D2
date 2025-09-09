/**
 * StatsPage Component
 * 
 * Statistics and analytics page for shortened URLs. Displays:
 * - List of all shortened URLs with their statistics
 * - Click counts and timestamps
 * - Expiry status and remaining time
 * - Interactive table/card view
 * - Mobile-responsive design
 */

import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Link,
  IconButton,
  Tooltip,
  useTheme,
  useMediaQuery,
  Divider,
  Stack
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Link as LinkIcon,
  Schedule as TimeIcon,
  Mouse as ClickIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';

import { getAllUrls, removeExpired, getStats } from '../utils/storage';
import { Log } from '../../LoggingMiddleware/logger';

const StatsPage = () => {
  const [urls, setUrls] = useState([]);
  const [stats, setStats] = useState({});
  const [lastUpdated, setLastUpdated] = useState(new Date());
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  /**
   * Load URLs and statistics from storage
   */
  const loadData = async () => {
    try {
      // Remove expired URLs first
      const removedCount = removeExpired();
      if (removedCount > 0) {
        await Log('frontend', 'info', 'page', `Removed ${removedCount} expired URLs from stats view`);
      }

      // Load current URLs and stats
      const allUrls = getAllUrls();
      const statistics = getStats();
      
      setUrls(allUrls);
      setStats(statistics);
      setLastUpdated(new Date());
      
      await Log('frontend', 'info', 'page', `Stats page loaded with ${allUrls.length} URLs`);
    } catch (error) {
      console.error('Error loading statistics:', error);
      await Log('frontend', 'error', 'page', `Failed to load statistics: ${error.message}`);
    }
  };

  // Load data on component mount and set up auto-refresh
  useEffect(() => {
    loadData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  /**
   * Format date for display
   * @param {string} dateString - ISO date string
   * @returns {string} Formatted date
   */
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  /**
   * Check if URL is expired
   * @param {string} expiresAt - ISO date string
   * @returns {boolean} True if expired
   */
  const isExpired = (expiresAt) => {
    return new Date() > new Date(expiresAt);
  };

  /**
   * Get time remaining until expiry
   * @param {string} expiresAt - ISO date string
   * @returns {string} Time remaining description
   */
  const getTimeRemaining = (expiresAt) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diffMs = expiry - now;
    
    if (diffMs <= 0) return 'Expired';
    
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) return `${diffDays}d`;
    if (diffHours > 0) return `${diffHours}h`;
    return `${diffMinutes}m`;
  };

  /**
   * Handle clicking a short URL (navigate to redirect page)
   * @param {string} shortcode - The shortcode to navigate to
   */
  const handleShortUrlClick = async (shortcode) => {
    try {
      await Log('frontend', 'info', 'page', `Stats page - navigating to shortcode: ${shortcode}`);
      window.open(`http://localhost:3000/${shortcode}`, '_blank');
    } catch (error) {
      console.error('Error navigating to short URL:', error);
    }
  };

  /**
   * Render statistics summary cards
   */
  const StatsSummary = () => (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      <Grid item xs={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h4" color="primary">
              {stats.total || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total URLs
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h4" color="success.main">
              {stats.active || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Active URLs
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h4" color="info.main">
              {stats.totalClicks || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total Clicks
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h4" color="error.main">
              {stats.expired || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Expired URLs
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  /**
   * Render mobile-friendly card view
   */
  const MobileCardView = () => (
    <Stack spacing={2}>
      {urls.map((url) => (
        <Card key={url.id} variant="outlined">
          <CardContent>
            {/* Original URL */}
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Original URL:
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                wordBreak: 'break-all', 
                mb: 2,
                color: 'text.primary'
              }}
            >
              {url.originalUrl}
            </Typography>

            {/* Short URL */}
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Short URL:
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Link
                component="button"
                variant="body2"
                onClick={() => handleShortUrlClick(url.shortcode)}
                sx={{ 
                  fontWeight: 'bold',
                  textAlign: 'left',
                  wordBreak: 'break-all'
                }}
              >
                localhost:3000/{url.shortcode}
              </Link>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Metrics */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
              <Chip 
                icon={<ClickIcon />}
                label={`${url.clickCount} clicks`}
                size="small"
                color="info"
                variant="outlined"
              />
              <Chip 
                icon={<TimeIcon />}
                label={getTimeRemaining(url.expiresAt)}
                size="small"
                color={isExpired(url.expiresAt) ? 'error' : 'success'}
                variant="outlined"
              />
            </Box>

            {/* Timestamps */}
            <Typography variant="caption" color="text.secondary" display="block">
              Created: {formatDate(url.createdAt)}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              Expires: {formatDate(url.expiresAt)}
            </Typography>
            {url.lastClickedAt && (
              <Typography variant="caption" color="text.secondary" display="block">
                Last clicked: {formatDate(url.lastClickedAt)}
              </Typography>
            )}
          </CardContent>
        </Card>
      ))}
    </Stack>
  );

  /**
   * Render desktop table view
   */
  const DesktopTableView = () => (
    <TableContainer component={Paper} variant="outlined">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Original URL</TableCell>
            <TableCell>Short URL</TableCell>
            <TableCell align="center">Clicks</TableCell>
            <TableCell align="center">Status</TableCell>
            <TableCell align="center">Created</TableCell>
            <TableCell align="center">Expires</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {urls.map((url) => (
            <TableRow key={url.id} hover>
              <TableCell>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    maxWidth: 250,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                  title={url.originalUrl}
                >
                  {url.originalUrl}
                </Typography>
              </TableCell>
              
              <TableCell>
                <Link
                  component="button"
                  variant="body2"
                  onClick={() => handleShortUrlClick(url.shortcode)}
                  sx={{ fontWeight: 'bold' }}
                >
                  /{url.shortcode}
                </Link>
              </TableCell>
              
              <TableCell align="center">
                <Chip 
                  label={url.clickCount}
                  size="small"
                  color="info"
                  variant="outlined"
                />
              </TableCell>
              
              <TableCell align="center">
                <Chip 
                  label={isExpired(url.expiresAt) ? 'Expired' : 'Active'}
                  size="small"
                  color={isExpired(url.expiresAt) ? 'error' : 'success'}
                  variant="outlined"
                />
              </TableCell>
              
              <TableCell align="center">
                <Typography variant="caption">
                  {formatDate(url.createdAt)}
                </Typography>
              </TableCell>
              
              <TableCell align="center">
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Typography variant="caption">
                    {formatDate(url.expiresAt)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ({getTimeRemaining(url.expiresAt)})
                  </Typography>
                </Box>
              </TableCell>
              
              <TableCell align="center">
                <Tooltip title="Open short URL">
                  <IconButton 
                    size="small" 
                    onClick={() => handleShortUrlClick(url.shortcode)}
                  >
                    <ViewIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box>
          <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            <AnalyticsIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
            URL Statistics
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Monitor your shortened URLs and their performance
          </Typography>
        </Box>
        
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={loadData}
          sx={{ minWidth: 120 }}
        >
          Refresh
        </Button>
      </Box>

      {/* Statistics Summary */}
      <StatsSummary />

      {/* Last Updated Info */}
      <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
        Last updated: {lastUpdated.toLocaleTimeString()}
      </Typography>

      {/* Content */}
      {urls.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No URLs Found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Start by shortening some URLs on the main page.
          </Typography>
        </Paper>
      ) : (
        <Box>
          {isMobile ? <MobileCardView /> : <DesktopTableView />}
        </Box>
      )}
    </Container>
  );
};

export default StatsPage;