// API Response Types
export interface Coordinates {
  lat: number;
  lon: number;
}

export interface Stop {
  stop_id: string;
  name: string;
  latitude: number;
  longitude: number;
  distance_km?: number;
  walking_time_minutes?: number;
}

export interface WalkingDirection {
  instruction: string;
  distance_meters: number;
  duration_seconds: number;
}

export interface RouteSegment {
  route_id: string;
  route_name: string;
  route_type: 'bus' | 'metro' | 'walking';
  from_stop: string;
  to_stop: string;
  from_stop_name: string;
  to_stop_name: string;
  time: number;
  cost: number;
  sequence_start: number;
  sequence_end: number;
  boarding_time?: number;
  transfer_time?: number;
  walking_directions?: WalkingDirection[];
}

export interface OptimizedRoute {
  path: string[];
  segments: RouteSegment[];
  total_time: number;
  total_cost: number;
  transfers: number;
  walking_time: number;
  total_distance_km: number;
  start_walking_time: number;
  end_walking_time: number;
  route_summary: string;
  alternative_routes_count: number;
  co2_saved_kg?: number;
  calories_burned?: number;
}

// Request Types
export interface RouteRequest {
  start: Coordinates;
  end: Coordinates;
  optimize_for: 'time' | 'cost' | 'transfers';
}

export interface StopRouteRequest {
  start_stop_id: string;
  end_stop_id: string;
  optimize_for: 'time' | 'cost' | 'transfers';
}

export interface NearbyStopsResponse {
  nearby_stops: Stop[];
}

export interface StopSearchResponse {
  suggestions: Stop[];
}

// UI State Types
export interface SearchFormData {
  startLocation: string;
  endLocation: string;
  startCoords?: Coordinates;
  endCoords?: Coordinates;
  optimizeFor: 'time' | 'cost' | 'transfers';
}

export interface MapState {
  center: [number, number];
  zoom: number;
  markers: Marker[];
  route?: OptimizedRoute;
}

export interface Marker {
  id: string;
  position: [number, number];
  type: 'start' | 'end' | 'stop' | 'route-point';
  label?: string;
  stop?: Stop;
}

// Application State
export interface AppState {
  isLoading: boolean;
  error: string | null;
  currentRoute: OptimizedRoute | null;
  searchHistory: SearchFormData[];
  favorites: SearchFormData[];
}

// Theme
export type Theme = 'light' | 'dark';

// Utility Types
export type OptimizationType = 'time' | 'cost' | 'transfers';

export interface APIError {
  detail: string;
}

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

// Map related types
export interface MapViewState {
  latitude: number;
  longitude: number;
  zoom: number;
}

export interface RouteVisualization {
  route: OptimizedRoute;
  polyline: [number, number][];
  markers: Marker[];
}

// Performance monitoring
export interface PerformanceMetrics {
  searchTime: number;
  renderTime: number;
  apiResponseTime: number;
}