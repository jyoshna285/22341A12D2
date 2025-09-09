/**
 * Application Entry Point
 * 
 * This file initializes the React application and renders the root App component.
 * It also sets up error boundaries and performance monitoring.
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// Get the root container
const container = document.getElementById('root');

// Create React root
const root = createRoot(container);

// Error boundary component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log error to logging service
    console.error('React Error Boundary caught an error:', error, errorInfo);
    
    // You can also log the error to the logging middleware here
    // Log('frontend', 'error', 'component', `React Error: ${error.message}`);
  }

  render() {
    if (this.state.hasError) {
      // Fallback UI
      return (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center',
          fontFamily: 'Roboto, Arial, sans-serif'
        }}>
          <h2>Oops! Something went wrong.</h2>
          <p>We're sorry, but there was an error loading the application.</p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Reload Application
          </button>
          {process.env.NODE_ENV === 'development' && (
            <details style={{ marginTop: '20px', textAlign: 'left' }}>
              <summary>Error Details (Development Mode)</summary>
              <pre style={{ 
                backgroundColor: '#f5f5f5', 
                padding: '10px', 
                overflow: 'auto',
                fontSize: '12px'
              }}>
                {this.state.error && this.state.error.stack}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

// Render the application with error boundary
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

// Performance monitoring (optional)
if (process.env.NODE_ENV === 'development') {
  // Log app startup
  console.log('URL Shortener App initialized in development mode');
}