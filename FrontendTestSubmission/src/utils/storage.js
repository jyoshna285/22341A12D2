/**
 * localStorage utility functions for URL shortener data persistence
 * 
 * This module provides a clean interface for managing shortened URLs
 * in the browser's localStorage, including automatic cleanup of expired URLs.
 */

const STORAGE_KEY = 'shortened_urls';

/**
 * Generate a unique alphanumeric shortcode
 * @param {number} length - Desired length of the shortcode (5-8 characters)
 * @returns {string} Generated shortcode
 */
export const generateShortcode = (length = 6) => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
};

/**
 * Get all URLs from localStorage
 * @returns {Array} Array of URL objects
 */
export const getAllUrls = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
};

/**
 * Save URLs array to localStorage
 * @param {Array} urls - Array of URL objects to save
 */
const saveUrls = (urls) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(urls));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    throw new Error('Failed to save data to localStorage');
  }
};

/**
 * Add a new shortened URL to storage
 * @param {Object} urlData - URL object containing originalUrl, shortcode, etc.
 * @returns {Object} The added URL object with generated shortcode if needed
 */
export const addUrl = (urlData) => {
  const urls = getAllUrls();
  
  // Generate unique shortcode if not provided
  if (!urlData.shortcode) {
    let shortcode;
    let attempts = 0;
    const maxAttempts = 10;
    
    do {
      shortcode = generateShortcode(6);
      attempts++;
      
      if (attempts >= maxAttempts) {
        throw new Error('Unable to generate unique shortcode after multiple attempts');
      }
    } while (urls.some(url => url.shortcode === shortcode));
    
    urlData.shortcode = shortcode;
  }
  
  // Check if custom shortcode already exists
  if (urls.some(url => url.shortcode === urlData.shortcode)) {
    throw new Error(`Shortcode "${urlData.shortcode}" already exists`);
  }
  
  // Add timestamps and initialize click count
  const newUrl = {
    ...urlData,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + (urlData.validityMinutes * 60 * 1000)).toISOString(),
    clickCount: 0,
    id: Date.now() + Math.random() // Simple unique ID generation
  };
  
  urls.push(newUrl);
  saveUrls(urls);
  
  return newUrl;
};

/**
 * Find URL by shortcode
 * @param {string} shortcode - The shortcode to search for
 * @returns {Object|null} URL object if found, null otherwise
 */
export const findByShortcode = (shortcode) => {
  const urls = getAllUrls();
  return urls.find(url => url.shortcode === shortcode) || null;
};

/**
 * Check if a URL has expired
 * @param {Object} url - URL object to check
 * @returns {boolean} True if expired, false otherwise
 */
export const isExpired = (url) => {
  return new Date() > new Date(url.expiresAt);
};

/**
 * Remove expired URLs from storage
 * @returns {number} Number of URLs removed
 */
export const removeExpired = () => {
  const urls = getAllUrls();
  const validUrls = urls.filter(url => !isExpired(url));
  const removedCount = urls.length - validUrls.length;
  
  if (removedCount > 0) {
    saveUrls(validUrls);
  }
  
  return removedCount;
};

/**
 * Update click count for a specific URL
 * @param {string} shortcode - The shortcode to update
 * @returns {Object|null} Updated URL object or null if not found
 */
export const updateClicks = (shortcode) => {
  const urls = getAllUrls();
  const urlIndex = urls.findIndex(url => url.shortcode === shortcode);
  
  if (urlIndex === -1) {
    return null;
  }
  
  urls[urlIndex].clickCount += 1;
  urls[urlIndex].lastClickedAt = new Date().toISOString();
  
  saveUrls(urls);
  return urls[urlIndex];
};

/**
 * Clear all URLs from storage (useful for testing)
 */
export const clearAll = () => {
  localStorage.removeItem(STORAGE_KEY);
};

/**
 * Get statistics about stored URLs
 * @returns {Object} Statistics object with counts and other metrics
 */
export const getStats = () => {
  const urls = getAllUrls();
  const now = new Date();
  
  return {
    total: urls.length,
    active: urls.filter(url => !isExpired(url)).length,
    expired: urls.filter(url => isExpired(url)).length,
    totalClicks: urls.reduce((sum, url) => sum + url.clickCount, 0),
    mostClicked: urls.sort((a, b) => b.clickCount - a.clickCount)[0] || null
  };
};