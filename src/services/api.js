import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'https://smartroute-backend.onrender.com/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, config.data || config.params);
    return config;
  },
  (error) => {
    console.error('[API] Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`[API] Response from ${response.config.url}:`, response.data);
    return response;
  },
  (error) => {
    console.error('[API] Response error:', error.response?.data || error.message);
    
    // Handle common error cases
    if (error.response?.status === 404) {
      throw new Error('Route not found. Please check your start and end locations.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.detail || 'Invalid request parameters.');
    } else if (error.response?.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please check your connection.');
    } else if (error.code === 'ERR_NETWORK') {
      throw new Error('Network error. Please check if the backend server is running.');
    }
    
    throw new Error(error.response?.data?.detail || error.message || 'An unexpected error occurred.');
  }
);

export class SmartRouteAPI {
  /**
   * Find optimal route between two coordinates
   */
  static async findRoute(request) {
    const response = await api.post('/route', request);
    return response.data;
  }

  /**
   * Find optimal route between two specific stops
   */
  static async findRouteByStops(request) {
    const response = await api.post('/route/stops', request);
    return response.data;
  }

  /**
   * Get nearby stops for given coordinates
   */
  static async getNearbyStops(lat, lon, limit = 10) {
    const response = await api.get('/stops/nearby', {
      params: { lat, lon, limit }
    });
    return response.data;
  }

  /**
   * Search stops by name
   */
  static async searchStops(query, limit = 10) {
    const response = await api.get('/stops/search', {
      params: { q: query, limit }
    });
    return response.data;
  }

  /**
   * Get all graph nodes for visualization
   */
  static async getGraphNodes() {
    const response = await api.get('/graph/nodes');
    return response.data;
  }

  /**
   * Get all graph edges for visualization
   */
  static async getGraphEdges() {
    const response = await api.get('/graph/edges');
    return response.data;
  }

  /**
   * Get algorithm execution steps for visualization
   */
  static async getAlgorithmSteps(request) {
    const response = await api.post('/graph/algorithm-steps', request);
    return response.data;
  }

  /**
   * Get network statistics
   */
  static async getNetworkStats() {
    const response = await api.get('/graph/stats');
    return response.data;
  }

  /**
   * Health check
   */
  static async healthCheck() {
    const response = await api.get('/health');
    return response.data;
  }

  /**
   * Test API connectivity
   */
  static async testConnection() {
    try {
      await this.healthCheck();
      return true;
    } catch (error) {
      console.error('[API] Connection test failed:', error);
      return false;
    }
  }
}

// Utility functions for coordinate validation and formatting
export const validateCoordinates = (lat, lon) => {
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
};

export const formatCoordinates = (lat, lon) => {
  return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
};

// Error handling utilities
export const handleAPIError = (error) => {
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }
  return error.message || 'An unexpected error occurred';
};

export { api };
export default SmartRouteAPI;