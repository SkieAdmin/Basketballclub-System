import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

// Globally intercept fetch to prevent aggressive caching on hosted environments
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  let [resource, config] = args;
  
  if (typeof resource === 'string') {
    // Only apply cache-busting to GET requests
    if (!config || !config.method || config.method.toUpperCase() === 'GET') {
      try {
        const urlObj = new URL(resource, window.location.origin);
        // Append timestamp to bypass CDN/browser cache
        urlObj.searchParams.append('_t', Date.now().toString());
        resource = urlObj.toString();
        
        config = {
          ...config,
          headers: {
            ...(config?.headers || {}),
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        };
      } catch (e) {
        // If URL parsing fails, proceed without cache-busting
        console.error("Fetch Interceptor Error:", e);
      }
    }
  }
  
  return originalFetch(resource, config);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
