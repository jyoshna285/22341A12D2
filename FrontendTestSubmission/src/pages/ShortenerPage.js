/**
 * ShortenerPage Component
 * 
 * Main page for URL shortening functionality. Allows users to:
 * - Submit up to 5 URLs for shortening
 * - Specify custom shortcodes and validity periods
 * - View shortened results with expiry information
 * - Handle validation and error states
 */

import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Alert,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Divider,
  Link,
  IconButton,
  Tooltip,
  Fade
} from '@mui/material';
import {
  ContentCopy as CopyIcon,
  OpenInNew as OpenIcon,
  AccessTime as TimeIcon,
  Link as LinkIcon,
  CheckCircle as SuccessIcon
} from '@mui/icons-material';

import UrlForm from '../components/UrlForm';
import { addUrl, removeExpired } from '../utils/storage';
import { Log } from '../../LoggingMiddleware/logger';

const ShortenerPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [shortenedUrls, setShortenedUrls] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Clean up expired URLs on component mount
  useEffect(() => {
    const removedCount = removeExpired();
    if (removedCount > 0) {
      Log('frontend', 'info', 'page', `Removed ${removedCount} expired URLs on app start`);
    }
  }, []);

  /**
   * Handle URL shortening submission
   * @param {Array} urls - Array of URL objects to shorten
   */
  const handleShortenUrls = async (urls) => {
    setIsLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // Log the shortening request
      await Log('frontend', 'info', 'component', `Shorten request validated for ${urls.length} URLs`);

      const results = [];
      
      // Process each URL
      for (const urlData of urls) {
        try {
          const shortenedUrl = addUrl(urlData);
          results.push(shortenedUrl);
          
          // Log successful creation
          await Log(
            'frontend', 
            'info', 
            'component', 
            `Shortened created: ${shortenedUrl.shortcode} for ${shortenedUrl.originalUrl} expiry=${shortenedUrl.expiresAt}`
          );
        } catch (err) {
          // Handle individual URL errors (like shortcode collision)
          if (err.message.includes('already exists')) {
            await Log(
              'frontend', 
              'warn', 
              'component', 
              `Custom shortcode collision: ${urlData.shortcode}`
            );
            throw new Error(`Shortcode "${urlData.shortcode}" is already taken. Please choose a different one.`);
          } else {
            throw err;
          }
        }
      }
      
      setShortenedUrls(results);
      setSuccess(`Successfully shortened ${results.length} URL${results.length > 1 ? 's' : ''}!`);
      
    } catch (err) {
      console.error('Error shortening URLs:', err);
      setError(err.message || 'Failed to shorten URLs. Please try again.');
      
      // Log the error
      await Log('frontend', 'error', 'component', `URL shortening failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Copy shortened URL to clipboard
   * @param {string} url - URL to copy
   */
  const copyToClipboard = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setSuccess('URL copied to clipboard!');
      setTimeout(() => setSuccess(''), 3000); // Clear after 3 seconds
    } catch (err) {
      console.error('Failed to copy URL:', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setSuccess('URL copied to clipboard!');
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  /**
   * Format expiry date for display
   * @param {string} expiresAt - ISO date string
   * @returns {string} Formatted date string
   */
  const formatExpiryDate = (expiresAt) => {
    const date = new Date(expiresAt);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  /**
   * Calculate time remaining until expiry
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
    
    if (diffDays > 0) return `${diffDays}d ${diffHours % 24}h remaining`;
    if (diffHours > 0) return `${diffHours}h ${diffMinutes % 60}m remaining`;
    return `${diffMinutes}m remaining`;
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          URL Shortener
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
          Create short, manageable links from your long URLs
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Fade in={!!error}>
          <Alert 
            severity="error" 
            sx={{ mb: 3 }}
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        </Fade>
      )}

      {/* Success Alert */}
      {success && (
        <Fade in={!!success}>
          <Alert 
            severity="success" 
            sx={{ mb: 3 }}
            onClose={() => setSuccess('')}
          >
            {success}
          </Alert>
        </Fade>
      )}

      <Grid container spacing={4}>
        {/* Left Column - URL Form */}
        <Grid item xs={12} lg={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <UrlForm 
              onSubmit={handleShortenUrls} 
              isLoading={isLoading} 
            />
          </Paper>
        </Grid>

        {/* Right Column - Results */}
        <Grid item xs={12} lg={6}>
          {shortenedUrls.length > 0 && (
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h5" component="h2" gutterBottom sx={{ mb: 3 }}>
                <SuccessIcon sx={{ mr: 1, verticalAlign: 'middle', color: 'success.main' }} />
                Shortened URLs
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {shortenedUrls.map((url, index) => (
                  <Card key={url.id} variant="outlined" sx={{ position: 'relative' }}>
                    <CardContent>
                      {/* Original URL */}
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          Original URL:
                        </Typography>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            wordBreak: 'break-all', 
                            color: 'text.primary',
                            fontSize: '0.9rem'
                          }}
                        >
                          {url.originalUrl}
                        </Typography>
                      </Box>

                      {/* Shortened URL */}
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          Short URL:
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Link
                            href={`http://localhost:3000/${url.shortcode}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ 
                              fontWeight: 'bold',
                              fontSize: '1rem',
                              textDecoration: 'none',
                              '&:hover': { textDecoration: 'underline' }
                            }}
                          >
                            http://localhost:3000/{url.shortcode}
                          </Link>
                          
                          <Tooltip title="Copy to clipboard">
                            <IconButton 
                              size="small" 
                              onClick={() => copyToClipboard(`http://localhost:3000/${url.shortcode}`)}
                            >
                              <CopyIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Open in new tab">
                            <IconButton 
                              size="small"
                              href={`http://localhost:3000/${url.shortcode}`}
                              target="_blank"
                              component="a"
                            >
                              <OpenIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>

                      <Divider sx={{ my: 2 }} />

                      {/* URL Details */}
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip 
                            label={url.shortcode} 
                            size="small" 
                            color="primary" 
                            variant="outlined"
                            icon={<LinkIcon />}
                          />
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <TimeIcon fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            Expires: {formatExpiryDate(url.expiresAt)}
                          </Typography>
                          <Chip 
                            label={getTimeRemaining(url.expiresAt)}
                            size="small"
                            color={getTimeRemaining(url.expiresAt) === 'Expired' ? 'error' : 'success'}
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>

              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Button
                  variant="outlined"
                  onClick={() => setShortenedUrls([])}
                  size="small"
                >
                  Clear Results
                </Button>
              </Box>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

export default ShortenerPage;