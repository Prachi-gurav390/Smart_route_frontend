import axios from 'axios';
import type {
  RouteRequest,
  StopRouteRequest,
  OptimizedRoute,
  NearbyStopsResponse,
  StopSearchResponse
} from '../types';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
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
  static async findRoute(request: RouteRequest): Promise<OptimizedRoute> {
    const response = await api.post<OptimizedRoute>('/route', request);
    return response.data;
  }

  /**
   * Find optimal route between two specific stops
   */
  static async findRouteByStops(request: StopRouteRequest): Promise<OptimizedRoute> {
    const response = await api.post<OptimizedRoute>('/route/stops', request);
    return response.data;
  }

  /**
   * Get nearby stops for given coordinates
   */
  static async getNearbyStops(
    lat: number, 
    lon: number, 
    limit: number = 10
  ): Promise<NearbyStopsResponse> {
    const response = await api.get<NearbyStopsResponse>('/stops/nearby', {
      params: { lat, lon, limit }
    });
    return response.data;
  }

  /**
   * Search stops by name
   */
  static async searchStops(
    query: string, 
    limit: number = 10
  ): Promise<StopSearchResponse> {
    const response = await api.get<StopSearchResponse>('/stops/search', {
      params: { q: query, limit }
    });
    return response.data;
  }

  /**
   * Health check
   */
  static async healthCheck(): Promise<{ status: string; service: string }> {
    const response = await api.get('/health');
    return response.data;
  }

  /**
   * Test API connectivity
   */
  static async testConnection(): Promise<boolean> {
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
export const validateCoordinates = (lat: number, lon: number): boolean => {
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
};

export const formatCoordinates = (lat: number, lon: number): string => {
  return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
};

// Error handling utilities
export const handleAPIError = (error: any): string => {
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }
  return error.message || 'An unexpected error occurred';
};

export default SmartRouteAPI;