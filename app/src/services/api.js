import { API_URL, API_TIMEOUT, API_RETRY_COUNT, API_RETRY_DELAY } from '../config';

// Helper function to delay execution
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper function to check if response is ok
const isResponseOk = (response) => {
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response;
};

// Helper function to handle API errors
const handleApiError = (error) => {
  console.error('API Error:', error);
  throw error;
};

// Main API request function with retry logic
export const apiRequest = async (endpoint, options = {}, retryCount = 0) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    clearTimeout(timeoutId);
    isResponseOk(response);
    return await response.json();
  } catch (error) {
    if (retryCount < API_RETRY_COUNT) {
      await delay(API_RETRY_DELAY * (retryCount + 1));
      return apiRequest(endpoint, options, retryCount + 1);
    }
    handleApiError(error);
  }
};

// API endpoints
export const api = {
  baseURL: API_URL,
  
  // Auth endpoints
  login: (credentials) => apiRequest('/api/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  
  register: (userData) => apiRequest('/api/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),

  // User endpoints
  getUserProfile: (uid) => apiRequest(`/api/user/${uid}`),
  
  updateUserProfile: (uid, data) => apiRequest(`/api/user/${uid}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Survey endpoints
  submitSurvey: (surveyData) => apiRequest('/api/survey', {
    method: 'POST',
    body: JSON.stringify(surveyData),
  }),

  getUserSurveys: (uid, startDate = null, endDate = null) => {
    let endpoint = `/api/survey/${uid}`;
    
    // Add date filters if provided
    if (startDate || endDate) {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      endpoint += `?${params.toString()}`;
    }
    
    return apiRequest(endpoint);
  },

  // Health check
  checkStatus: () => apiRequest('/api/test'),
}; 