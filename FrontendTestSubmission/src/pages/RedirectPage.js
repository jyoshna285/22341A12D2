/**
 * RedirectPage Component
 * 
 * Handles client-side redirection for shortened URLs.
 * When a user visits /:shortcode, this component:
 * - Looks up the shortcode in localStorage
 * - Checks if the URL is expired
 * - Increments click count and logs the event
 * - Redirects to the original URL or shows error page
 */

import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Box,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import {
  Error as ErrorIcon,
  Schedule as TimeIcon,
  Link as LinkIcon,
  Home as HomeIcon
} from '@mui/icons-material';

import { findByShortcode, updateClicks, isExpired } from '../utils/storage';
import { Log } from '../../LoggingMiddleware/logger';

const RedirectPage = () => {
  const { shortcode } = useParams();
  const [status, setStatus] = useState('loading'); // loading, redirecting, error
  const [urlData, setUrlData] = useState(null);
  const [countdown, setCountdown] = useState(3);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    handleRedirect();
  }, [shortcode]);

  /**
   * Handle the redirection logic
   */
  const handleRedirect = async () => {
    try {
      if (!shortcode) {
        setStatus('error');
        setErrorMessage('No shortcode provided');
        await Log('frontend', 'warn', 'page', 'Redirect failed - no shortcode provided');
        return;
      }

      // Look up the shortcode in storage
      const url = findByShortcode(shortcode);
      
      if (!url) {
        setStatus('error');
        setErrorMessage(`Short URL "${shortcode}" not found. It may have been deleted or never existed.`);
        await Log('frontend', 'warn', 'page', `Redirect failed for ${shortcode} - not found`);
        return;
      }

      // Check if the URL has expired
      if (isExpired(url)) {
        setStatus('error');
        setErrorMessage(`Short URL "${shortcode}" has expired on ${new Date(url.expiresAt).toLocaleString()}.`);
        await Log('frontend', 'warn', 'page', `Redirect failed for ${shortcode} - expired`);
        return;
      }

      // URL is valid, prepare for redirect
      setUrlData(url);
      setStatus('redirecting');

      // Update click count
      const updatedUrl = updateClicks(shortcode);
      await Log('frontend', 'info', 'page', `Redirecting ${shortcode} to ${url.originalUrl}`);

      // Start countdown timer
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            // Perform the redirect
            window.location.href = url.originalUrl;
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // Cleanup function
      return () => clearInterval(timer);

    } catch (error) {
      console.error('Error handling redirect:', error);
      setStatus('error');
      setErrorMessage('An unexpected error occurred while processing the redirect.');
      await Log('frontend', 'error', 'page', `Redirect error for ${shortcode}: ${error.message}`);
    }
  };

  /**
   * Manual redirect function (skip countdown)
   */
  const handleManualRedirect = async () => {
    if (urlData) {
      await Log('frontend', 'info', 'page', `Manual redirect to ${urlData.originalUrl} from ${shortcode}`);
      window.location.href = urlData.originalUrl;
    }
  };

  /**
   * Render loading state
   */
  if (status === 'loading') {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={48} sx={{ mb: 3 }} />
          <Typography variant="h5" gutterBottom>
            Looking up short URL...
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Checking: /{shortcode}
          </Typography>
        </Paper>
      </Container>
    );
  }

  /**
   * Render redirecting state
   */
  if (status === 'redirecting' && urlData) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
          <Box sx={{ mb: 3 }}>
            <LinkIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
            <Typography variant="h4" gutterBottom color="success.main">
              Redirecting...
            </Typography>
          </Box>

          <Alert severity="success" sx={{ mb: 3, textAlign: 'left' }}>
            <Typography variant="body1" gutterBottom>
              <strong>Short URL found!</strong>
            </Typography>
            <Typography variant="body2">
              You will be redirected to the original URL in <strong>{countdown}</strong> seconds.
            </Typography>
          </Alert>

          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Original URL:
              </Typography>
              <Typography 
                variant="body1" 
                sx={{ 
                  wordBreak: 'break-all',
                  fontWeight: 'medium',
                  mb: 2
                }}
              >
                {urlData.originalUrl}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Shortcode: {urlData.shortcode}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary">
                    Clicks: {urlData.clickCount + 1}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="contained"
              size="large"
              onClick={handleManualRedirect}
            >
              Go Now
            </Button>
            <Button
              variant="outlined"
              href="/"
              startIcon={<HomeIcon />}
            >
              Back to Home
            </Button>
          </Box>
        </Paper>
      </Container>
    );
  }

  /**
   * Render error state
   */
  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
        <Box sx={{ mb: 3 }}>
          <ErrorIcon sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom color="error.main">
            URL Not Found
          </Typography>
        </Box>

        <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
          <Typography variant="body1" gutterBottom>
            <strong>Short URL Error</strong>
          </Typography>
          <Typography variant="body2">
            {errorMessage}
          </Typography>
        </Alert>

        <Card variant="outlined" sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Requested Shortcode:
            </Typography>
            <Typography variant="h6" sx={{ fontFamily: 'monospace', color: 'error.main' }}>
              /{shortcode}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="body2" color="text.secondary">
              <strong>Possible reasons:</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary" component="ul" sx={{ textAlign: 'left', mt: 1 }}>
              <li>The short URL has expired</li>
              <li>The shortcode was mistyped</li>
              <li>The URL was never created</li>
              <li>The URL was manually deleted</li>
            </Typography>
          </CardContent>
        </Card>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            href="/"
            startIcon={<HomeIcon />}
            size="large"
          >
            Create New Short URL
          </Button>
          <Button
            variant="outlined"
            href="/stats"
            startIcon={<TimeIcon />}
          >
            View All URLs
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default RedirectPage;