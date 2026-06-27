// API Configuration
const DEV_API_URL = 'http://192.168.133.15:5000';
const PROD_API_URL = 'https://your-production-api.com'; // Replace with your production URL

// Use environment variable if available, otherwise fall back to development URL
export const API_URL = process.env.REACT_NATIVE_API_URL || DEV_API_URL;

// API timeout in milliseconds
export const API_TIMEOUT = 10000;

// Retry configuration
export const API_RETRY_COUNT = 3;
export const API_RETRY_DELAY = 1000;

// For physical device, use your computer's actual IP address like: 'http://192.168.1.xxx:5000' 