import type { OptimizedRoute, Coordinates } from '../types';

// Format time utilities
export const formatTime = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${remainingMinutes}m`;
};

export const formatTimeDetailed = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} minutes`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  }
  
  return `${hours} ${hours === 1 ? 'hour' : 'hours'} ${remainingMinutes} minutes`;
};

// Format cost utilities
export const formatCost = (cost: number): string => {
  return `₹${cost.toFixed(0)}`;
};

export const formatCostDetailed = (cost: number): string => {
  return `₹${cost.toFixed(2)}`;
};

// Distance formatting
export const formatDistance = (km: number): string => {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
};

// Route type utilities
export const getRouteTypeIcon = (type: string): string => {
  switch (type.toLowerCase()) {
    case 'metro':
      return '🚇';
    case 'bus':
      return '🚌';
    case 'walking':
      return '🚶';
    default:
      return '🚌';
  }
};

export const getRouteTypeColor = (type: string): string => {
  switch (type.toLowerCase()) {
    case 'metro':
      return '#dc2626'; // red-600
    case 'bus':
      return '#2563eb'; // blue-600
    case 'walking':
      return '#16a34a'; // green-600
    default:
      return '#6b7280'; // gray-500
  }
};

export const getRouteTypeName = (type: string): string => {
  switch (type.toLowerCase()) {
    case 'metro':
      return 'Metro';
    case 'bus':
      return 'Bus';
    case 'walking':
      return 'Walking';
    default:
      return 'Transit';
  }
};

// Optimization type utilities
export const getOptimizationIcon = (type: string): string => {
  switch (type.toLowerCase()) {
    case 'time':
      return '⏱️';
    case 'cost':
      return '💰';
    case 'transfers':
      return '🔄';
    default:
      return '⏱️';
  }
};

export const getOptimizationLabel = (type: string): string => {
  switch (type.toLowerCase()) {
    case 'time':
      return 'Fastest Route';
    case 'cost':
      return 'Cheapest Route';
    case 'transfers':
      return 'Fewest Transfers';
    default:
      return 'Optimized Route';
  }
};

// Coordinate utilities
export const calculateDistance = (coord1: Coordinates, coord2: Coordinates): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (coord2.lat - coord1.lat) * Math.PI / 180;
  const dLon = (coord2.lon - coord1.lon) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(coord1.lat * Math.PI / 180) * Math.cos(coord2.lat * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export const formatCoordinates = (lat: number, lon: number): string => {
  return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
};

export const validateCoordinates = (lat: number, lon: number): boolean => {
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
};

// Route analysis utilities
export const analyzeRoute = (route: OptimizedRoute) => {
  const segments = route.segments;
  const routeTypes = segments.map(s => s.route_type);
  const uniqueTypes = [...new Set(routeTypes)];
  
  return {
    totalSegments: segments.length,
    transportModes: uniqueTypes,
    isMultiModal: uniqueTypes.length > 1,
    hasWalking: routeTypes.includes('walking'),
    hasMetro: routeTypes.includes('metro'),
    hasBus: routeTypes.includes('bus'),
    totalStops: route.path.length,
    efficiency: {
      timePerKm: route.total_distance_km > 0 ? route.total_time / route.total_distance_km : 0,
      costPerKm: route.total_distance_km > 0 ? route.total_cost / route.total_distance_km : 0,
      walkingRatio: route.walking_time / route.total_time,
    }
  };
};

// Environmental impact utilities
export const formatEnvironmentalImpact = (route: OptimizedRoute) => {
  const co2Saved = route.co2_saved_kg || 0;
  const caloriesBurned = route.calories_burned || 0;
  
  return {
    co2: {
      value: co2Saved,
      formatted: `${co2Saved.toFixed(2)} kg CO₂ saved`,
      emoji: '🌱',
    },
    calories: {
      value: caloriesBurned,
      formatted: `${caloriesBurned} calories burned`,
      emoji: '🔥',
    },
    impact: co2Saved > 1 ? 'High environmental benefit' : 'Moderate environmental benefit',
  };
};

// Search utilities
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const generateSearchId = (): string => {
  return `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Local storage utilities
export const saveToLocalStorage = (key: string, data: any): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

export const loadFromLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return defaultValue;
  }
};

export const removeFromLocalStorage = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to remove from localStorage:', error);
  }
};

// URL utilities for sharing routes
export const generateShareableURL = (_route: OptimizedRoute, startCoords: Coordinates, endCoords: Coordinates): string => {
  const params = new URLSearchParams({
    start_lat: startCoords.lat.toString(),
    start_lon: startCoords.lon.toString(),
    end_lat: endCoords.lat.toString(),
    end_lon: endCoords.lon.toString(),
    optimize: 'time', // default to time optimization
  });
  
  return `${window.location.origin}?${params.toString()}`;
};

// Error utilities
export const getErrorMessage = (error: any): string => {
  if (typeof error === 'string') {
    return error;
  }
  
  if (error?.response?.data?.detail) {
    return error.response.data.detail;
  }
  
  if (error?.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
};

// Color utilities
export const interpolateColor = (startColor: string, endColor: string, factor: number): string => {
  const start = hexToRgb(startColor);
  const end = hexToRgb(endColor);
  
  if (!start || !end) return startColor;
  
  const r = Math.round(start.r + factor * (end.r - start.r));
  const g = Math.round(start.g + factor * (end.g - start.g));
  const b = Math.round(start.b + factor * (end.b - start.b));
  
  return `rgb(${r}, ${g}, ${b})`;
};

const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
};