/**
 * UrlForm Component
 * 
 * A reusable form component for URL shortening that supports:
 * - Multiple URL input (up to 5 URLs)
 * - Custom shortcode specification
 * - Validity period setting
 * - Client-side validation
 * - Material UI styling
 */

import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Card,
  CardContent,
  IconButton,
  Alert,
  Chip,
  InputAdornment,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Link as LinkIcon,
  Schedule as ScheduleIcon,
  Label as LabelIcon
} from '@mui/icons-material';

const MAX_URLS = 5;
const DEFAULT_VALIDITY = 30; // minutes
const SHORTCODE_MIN_LENGTH = 3;
const SHORTCODE_MAX_LENGTH = 20;

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid URL
 */
const isValidUrl = (url) => {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Validate shortcode format (alphanumeric only)
 * @param {string} shortcode - Shortcode to validate
 * @returns {boolean} True if valid shortcode
 */
const isValidShortcode = (shortcode) => {
  const regex = /^[a-zA-Z0-9]+$/;
  return regex.test(shortcode) && 
         shortcode.length >= SHORTCODE_MIN_LENGTH && 
         shortcode.length <= SHORTCODE_MAX_LENGTH;
};

const UrlForm = ({ onSubmit, isLoading }) => {
  // State for URL entries
  const [urls, setUrls] = useState([
    { originalUrl: '', shortcode: '', validityMinutes: DEFAULT_VALIDITY }
  ]);
  
  // Validation errors
  const [errors, setErrors] = useState({});

  /**
   * Add a new URL input row
   */
  const addUrlRow = () => {
    if (urls.length < MAX_URLS) {
      setUrls([
        ...urls,
        { originalUrl: '', shortcode: '', validityMinutes: DEFAULT_VALIDITY }
      ]);
    }
  };

  /**
   * Remove a URL input row
   * @param {number} index - Index of the row to remove
   */
  const removeUrlRow = (index) => {
    if (urls.length > 1) {
      const newUrls = urls.filter((_, i) => i !== index);
      setUrls(newUrls);
      
      // Remove errors for this index
      const newErrors = { ...errors };
      delete newErrors[`originalUrl_${index}`];
      delete newErrors[`shortcode_${index}`];
      delete newErrors[`validityMinutes_${index}`];
      setErrors(newErrors);
    }
  };

  /**
   * Update URL data for a specific index
   * @param {number} index - Index of the URL to update
   * @param {string} field - Field name to update
   * @param {string} value - New value
   */
  const updateUrl = (index, field, value) => {
    const newUrls = [...urls];
    newUrls[index] = { ...newUrls[index], [field]: value };
    setUrls(newUrls);

    // Clear related error when user starts typing
    const errorKey = `${field}_${index}`;
    if (errors[errorKey]) {
      const newErrors = { ...errors };
      delete newErrors[errorKey];
      setErrors(newErrors);
    }
  };

  /**
   * Validate all form inputs
   * @returns {boolean} True if all inputs are valid
   */
  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    urls.forEach((url, index) => {
      // Validate original URL
      if (!url.originalUrl.trim()) {
        newErrors[`originalUrl_${index}`] = 'URL is required';
        isValid = false;
      } else if (!isValidUrl(url.originalUrl.trim())) {
        newErrors[`originalUrl_${index}`] = 'Please enter a valid URL (http:// or https://)';
        isValid = false;
      }

      // Validate custom shortcode if provided
      if (url.shortcode.trim()) {
        if (!isValidShortcode(url.shortcode.trim())) {
          newErrors[`shortcode_${index}`] = `Shortcode must be alphanumeric and ${SHORTCODE_MIN_LENGTH}-${SHORTCODE_MAX_LENGTH} characters`;
          isValid = false;
        }
      }

      // Validate validity minutes
      const validity = parseInt(url.validityMinutes);
      if (isNaN(validity) || validity <= 0) {
        newErrors[`validityMinutes_${index}`] = 'Validity must be a positive number';
        isValid = false;
      }
    });

    // Check for duplicate shortcodes in the form
    const customShortcodes = urls
      .map(url => url.shortcode.trim())
      .filter(code => code.length > 0);
    
    const duplicateCodes = customShortcodes.filter((code, index) => 
      customShortcodes.indexOf(code) !== index
    );

    if (duplicateCodes.length > 0) {
      urls.forEach((url, index) => {
        if (duplicateCodes.includes(url.shortcode.trim())) {
          newErrors[`shortcode_${index}`] = 'Duplicate shortcode in form';
          isValid = false;
        }
      });
    }

    setErrors(newErrors);
    return isValid;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Filter out empty URLs and prepare data
      const validUrls = urls
        .filter(url => url.originalUrl.trim())
        .map(url => ({
          originalUrl: url.originalUrl.trim(),
          shortcode: url.shortcode.trim() || null,
          validityMinutes: parseInt(url.validityMinutes) || DEFAULT_VALIDITY
        }));

      if (validUrls.length > 0) {
        onSubmit(validUrls);
      }
    }
  };

  /**
   * Reset form to initial state
   */
  const resetForm = () => {
    setUrls([{ originalUrl: '', shortcode: '', validityMinutes: DEFAULT_VALIDITY }]);
    setErrors({});
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%', maxWidth: 800 }}>
      <Typography variant="h5" component="h2" gutterBottom sx={{ mb: 3 }}>
        Shorten Your URLs
      </Typography>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Enter up to {MAX_URLS} URLs to shorten. Each URL can have a custom shortcode and expiry time.
      </Typography>

      {urls.map((url, index) => (
        <Card key={index} sx={{ mb: 2, border: '1px solid', borderColor: 'divider' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ flexGrow: 1 }}>
                URL #{index + 1}
              </Typography>
              {urls.length > 1 && (
                <Tooltip title="Remove this URL">
                  <IconButton 
                    onClick={() => removeUrlRow(index)}
                    color="error"
                    size="small"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              )}
            </Box>

            <Grid container spacing={2}>
              {/* Original URL Input */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Original URL"
                  placeholder="https://example.com/very-long-url"
                  value={url.originalUrl}
                  onChange={(e) => updateUrl(index, 'originalUrl', e.target.value)}
                  error={!!errors[`originalUrl_${index}`]}
                  helperText={errors[`originalUrl_${index}`]}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LinkIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Custom Shortcode Input */}
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Custom Shortcode"
                  placeholder="my-link"
                  value={url.shortcode}
                  onChange={(e) => updateUrl(index, 'shortcode', e.target.value)}
                  error={!!errors[`shortcode_${index}`]}
                  helperText={errors[`shortcode_${index}`] || `${SHORTCODE_MIN_LENGTH}-${SHORTCODE_MAX_LENGTH} chars, alphanumeric`}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LabelIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Validity Period Input */}
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Validity (minutes)"
                  value={url.validityMinutes}
                  onChange={(e) => updateUrl(index, 'validityMinutes', e.target.value)}
                  error={!!errors[`validityMinutes_${index}`]}
                  helperText={errors[`validityMinutes_${index}`]}
                  inputProps={{ min: 1, max: 43200 }} // Max 30 days
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <ScheduleIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ))}

      {/* Add URL Button */}
      {urls.length < MAX_URLS && (
        <Box sx={{ mb: 3 }}>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={addUrlRow}
            sx={{ mb: 2 }}
          >
            Add Another URL ({urls.length}/{MAX_URLS})
          </Button>
        </Box>
      )}

      {/* Form Actions */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={isLoading}
          sx={{ minWidth: 120 }}
        >
          {isLoading ? 'Shortening...' : 'Shorten URLs'}
        </Button>
        
        <Button
          type="button"
          variant="outlined"
          onClick={resetForm}
          disabled={isLoading}
        >
          Reset Form
        </Button>
      </Box>

      {/* Information Chips */}
      <Box sx={{ mt: 3, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Chip 
          label={`Default validity: ${DEFAULT_VALIDITY} minutes`} 
          size="small" 
          color="info"
          variant="outlined"
        />
        <Chip 
          label="Generated shortcodes are 6 characters" 
          size="small" 
          color="info"
          variant="outlined"
        />
        <Chip 
          label="All shortened URLs are unique" 
          size="small" 
          color="success"
          variant="outlined"
        />
      </Box>
    </Box>
  );
};

export default UrlForm;