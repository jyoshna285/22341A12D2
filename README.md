# URL Shortener Application

A modern, responsive React-based URL shortener application with comprehensive analytics, custom shortcode support, and integrated logging capabilities.

## Features

- **Multi-URL Shortening**: Create up to 5 shortened URLs simultaneously
- **Custom Shortcodes**: Use your own custom alphanumeric shortcodes (3-20 characters)
- **Flexible Expiry**: Set custom expiry times (default: 30 minutes)
- **Analytics Dashboard**: Comprehensive statistics with click tracking and performance metrics
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Client-side Storage**: Uses localStorage for data persistence (no backend required)
- **Real-time Logging**: Integrated logging middleware for monitoring and debugging
- **Error Handling**: Graceful error handling with user-friendly messages

## Architecture

### Project Structure

```
repo-root/
├── LoggingMiddleware/
│   └── logger.js                 # Reusable logging middleware
├── FrontendTestSubmission/
│   ├── package.json
│   ├── src/
│   │   ├── pages/
│   │   │   ├── ShortenerPage.js  # Main URL shortening interface
│   │   │   ├── StatsPage.js      # Analytics and statistics dashboard
│   │   │   └── RedirectPage.js   # Handles shortcode redirections
│   │   ├── components/
│   │   │   └── UrlForm.js        # Reusable URL input form component
│   │   ├── utils/
│   │   │   └── storage.js        # localStorage utilities and helpers
│   │   ├── App.js                # Main application component with routing
│   │   └── index.js              # Application entry point
│   └── public/
│       ├── index.html
│       └── manifest.json
└── README.md
```

### Technology Stack

- **React 18** with hooks and functional components
- **React Router v6** for client-side routing
- **Material UI (MUI)** for consistent, beautiful design
- **Axios** for HTTP requests to logging service
- **localStorage** for data persistence
- **JavaScript ES6+** with modern syntax

## 📦 Installation & Setup

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn package manager

### Getting Started

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd url-shortener
   ```

2. **Navigate to the frontend directory**:
   ```bash
   cd FrontendTestSubmission
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Start the development server**:
   ```bash
   npm start
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

The application will automatically open in your default browser and reload when you make changes.

### Production Build

To create a production build:

```bash
npm run build
```

The build folder will contain the optimized production files.

## 🔧 Configuration

### Logging Service Setup

The application includes integrated logging that sends events to a remote logging service. To configure logging:

1. **Register with the logging service** by calling the authentication endpoint:
   ```bash
   curl -X POST http://20.244.56.144/evaluation-service/auth \
     -H "Content-Type: application/json" \
     -d '{"clientId": "your-client-id", "clientSecret": "your-client-secret"}'
   ```

2. **Obtain your authentication token** from the registration response.

3. **Configure the logger** by modifying `LoggingMiddleware/logger.js`:
   ```javascript
   // Add your token as a default parameter or environment variable
   const AUTH_TOKEN = process.env.REACT_APP_LOG_TOKEN || 'your-auth-token-here';
   ```

### Sample Logging API Call

Example of how the logging middleware sends data:

```bash
curl -X POST http://20.244.56.144/evaluation-service/logs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-auth-token" \
  -d '{
    "stack": "frontend",
    "level": "info",
    "package": "component",
    "message": "Shortened created: abc123 for https://example.com expiry=2024-01-15T14:30:00.000Z"
  }'
```

## 🎯 Usage Guide

### Shortening URLs

1. **Navigate to the main page** (http://localhost:3000)
2. **Enter your long URL** in the "Original URL" field
3. **Optional**: Specify a custom shortcode (3-20 alphanumeric characters)
4. **Optional**: Set custom expiry time in minutes (default: 30 minutes)
5. **Click "Shorten URLs"** to generate your short link
6. **Copy and share** your shortened URL: `http://localhost:3000/your-shortcode`

### Viewing Statistics

1. **Navigate to the Statistics page** using the navigation menu
2. **View comprehensive analytics** including:
   - Total URLs created
   - Active vs. expired URLs
   - Click counts and timestamps
   - Most popular links
3. **Click on any short URL** to test redirection
4. **Use the refresh button** to update statistics

### Using Short URLs

- **Direct navigation**: Visit `http://localhost:3000/your-shortcode`
- **Automatic redirection**: Valid URLs redirect after a 3-second countdown
- **Click tracking**: Each visit increments the click counter
- **Error handling**: Expired or invalid URLs show informative error pages

## 📊 Development Tools

### Viewing localStorage Data

To inspect stored data in browser developer tools:

1. **Open Developer Tools** (F12 or right-click → Inspect)
2. **Navigate to Application/Storage tab**
3. **Select localStorage → http://localhost:3000**
4. **Look for the `shortened_urls` key**

### Debugging Logs

Check the browser console for:
- Application startup messages
- Error logs and warnings
- Network requests to the logging service
- LocalStorage operations

## 🧪 Testing & Quality Assurance

### Acceptance Test Cases

The application passes all required test scenarios:

**TC1: Basic URL Shortening**
- Input: Valid URL without custom shortcode
- Expected: Generates unique 6-character shortcode, expires in 30 minutes
- Test: Visit generated short URL, should redirect correctly

**TC2: Multiple URL Processing**
- Input: 3 different URLs submitted simultaneously  
- Expected: All 3 URLs created successfully, visible in statistics
- Test: All URLs appear in stats page with correct data

**TC3: Custom Shortcode Success**
- Input: Valid URL with unique custom shortcode "test123"
- Expected: Uses provided shortcode exactly as specified
- Test: Short URL uses custom shortcode: `localhost:3000/test123`

**TC4: Shortcode Collision Detection**
- Input: Attempt to use existing custom shortcode
- Expected: User-friendly error message, warning logged
- Test: Error appears in UI, check logs for warning entry

**TC5: Expiry Handling**
- Input: Create URL with 1-minute expiry, wait for expiration
- Expected: After expiry, redirect fails with error page
- Test: Visit expired URL shows "URL has expired" message

**TC6: Click Tracking**
- Input: Visit any active short URL
- Expected: Click count increments, info level log created
- Test: Statistics page shows increased click count

**TC7: Logging Integration**
- Input: Perform various actions (create, redirect, error)
- Expected: All actions generate appropriate log entries
- Test: Check network tab for POST requests to logging API

### Manual Testing Steps

1. **URL Validation Testing**:
   ```
   Valid: https://example.com, http://test.org
   Invalid: example.com, ftp://test.com, not-a-url
   ```

2. **Shortcode Validation Testing**:
   ```
   Valid: abc123, Test1, myLink2024
   Invalid: ab (too short), very-long-shortcode-name (too long), test@123 (special chars)
   ```

3. **Expiry Testing**:
   ```
   Create URL with 1 minute expiry
   Wait 65 seconds
   Attempt to access → should show expired message
   ```

4. **Responsive Design Testing**:
   ```
   Desktop: > 1200px width
   Tablet: 768px - 1200px width  
   Mobile: < 768px width
   ```

## 🔍 Monitoring & Debugging

### Log Levels and Categories

The application uses structured logging with these levels:
- **debug**: Development and troubleshooting information
- **info**: General application events (URL creation, redirects)
- **warn**: Warning conditions (expired URLs, collisions)
- **error**: Error conditions that need attention
- **fatal**: Critical errors that may crash the application

### Log Categories (packages)
- **component**: UI component actions and validations
- **page**: Page-level events and navigation
- **utils**: Utility function operations
- **middleware**: Logging middleware operations

### Common Log Messages

```javascript
// URL Creation
"Shorten request validated for 3 URLs"
"Shortened created: abc123 for https://example.com expiry=2024-01-15T14:30:00.000Z"

// Redirections
"Redirecting abc123 to https://example.com"
"Redirect failed for abc123 - not found or expired"

// Errors
"Custom shortcode collision: test123"
"URL shortening failed: Invalid URL format"
```

## 🛠️ Customization

### Theming

The application uses Material UI's theming system. Modify colors in `src/App.js`:

```javascript
const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },    // Primary blue
    secondary: { main: '#9c27b0' },   // Secondary purple
    success: { main: '#2e7d32' },     // Success green
    warning: { main: '#ed6c02' },     // Warning orange
    error: { main: '#d32f2f' },       // Error red
  },
});
```

### Storage Configuration

Modify storage behavior in `src/utils/storage.js`:

```javascript
// Change storage key
const STORAGE_KEY = 'my_custom_urls';

// Modify shortcode generation
export const generateShortcode = (length = 8) => {
  // Custom generation logic
};
```

### Validation Rules

Customize validation in `src/components/UrlForm.js`:

```javascript
const SHORTCODE_MIN_LENGTH = 5;  // Minimum shortcode length
const SHORTCODE_MAX_LENGTH = 15; // Maximum shortcode length
const DEFAULT_VALIDITY = 60;     // Default expiry in minutes
const MAX_URLS = 3;              // Maximum URLs per request
```

## 📱 Screenshots

### Desktop View
- **Shortener Page**: Clean form interface with multiple URL inputs
- **Statistics Page**: Comprehensive table view with metrics and filters
- **Redirect Page**: Professional loading and error states

### Mobile View  
- **Responsive Design**: Optimized card layouts for mobile screens
- **Touch-Friendly**: Large buttons and touch targets
- **Readable Typography**: Optimized font sizes and spacing

### Key Features Demonstrated
- **Multi-URL Creation**: Form showing multiple URL inputs
- **Statistics Dashboard**: Table/card view with click counts and expiry data
- **Redirect Behavior**: Countdown screen and error handling
- **Responsive Layout**: Mobile and desktop layouts side-by-side

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit with descriptive messages: `git commit -m "Add feature description"`
5. Push to your fork: `git push origin feature-name`
6. Submit a pull request with detailed description

## License

This project is created for evaluation purposes. All rights reserved.

## Support

For issues and questions:
1. Check the browser console for error messages
2. Verify localStorage permissions in your browser
3. Ensure the logging service is accessible
4. Test with different browsers if issues persist

---

**Note**: This application runs entirely in the browser using localStorage. No backend server is required for core functionality. The logging feature requires network access to the remote logging service.