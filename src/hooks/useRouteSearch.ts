import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SmartRouteAPI } from '../services/api';
import type {
  RouteRequest,
  StopRouteRequest,
  OptimizedRoute
} from '../types';

// Route search hooks
export const useRouteSearch = () => {
  return useMutation({
    mutationFn: (request: RouteRequest) => SmartRouteAPI.findRoute(request),
    onSuccess: (data) => {
      console.log('[Hook] Route search successful:', data);
    },
    onError: (error) => {
      console.error('[Hook] Route search failed:', error);
    },
  });
};

export const useStopRouteSearch = () => {
  return useMutation({
    mutationFn: (request: StopRouteRequest) => SmartRouteAPI.findRouteByStops(request),
    onSuccess: (data) => {
      console.log('[Hook] Stop route search successful:', data);
    },
    onError: (error) => {
      console.error('[Hook] Stop route search failed:', error);
    },
  });
};

// Nearby stops hook
export const useNearbyStops = (lat: number, lon: number, limit: number = 10, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['nearbyStops', lat, lon, limit],
    queryFn: () => SmartRouteAPI.getNearbyStops(lat, lon, limit),
    enabled: enabled && lat !== 0 && lon !== 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
};

// Stop search hook with debouncing
export const useStopSearch = (query: string, limit: number = 10) => {
  return useQuery({
    queryKey: ['stopSearch', query, limit],
    queryFn: () => SmartRouteAPI.searchStops(query, limit),
    enabled: query.length >= 2, // Only search when query is at least 2 characters
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
};

// Health check hook
export const useHealthCheck = () => {
  return useQuery({
    queryKey: ['healthCheck'],
    queryFn: () => SmartRouteAPI.healthCheck(),
    refetchInterval: 30000, // Check every 30 seconds
    retry: 3,
  });
};

// Connection test hook
export const useConnectionTest = () => {
  return useMutation({
    mutationFn: () => SmartRouteAPI.testConnection(),
    onSuccess: (isConnected) => {
      console.log('[Hook] Connection test result:', isConnected ? 'Connected' : 'Disconnected');
    },
    onError: (error) => {
      console.error('[Hook] Connection test failed:', error);
    },
  });
};

// Combined hook for route planning workflow
export const useRoutePlanning = () => {
  const queryClient = useQueryClient();
  const routeSearch = useRouteSearch();
  const stopRouteSearch = useStopRouteSearch();

  const searchRoute = async (request: RouteRequest | StopRouteRequest) => {
    try {
      let result: OptimizedRoute;
      
      if ('start' in request) {
        // Coordinate-based search
        result = await routeSearch.mutateAsync(request);
      } else {
        // Stop-based search
        result = await stopRouteSearch.mutateAsync(request);
      }

      // Cache the result for quick access
      queryClient.setQueryData(['currentRoute'], result);
      
      return result;
    } catch (error) {
      throw error;
    }
  };

  const clearRoute = () => {
    queryClient.removeQueries({ queryKey: ['currentRoute'] });
  };

  const getCurrentRoute = (): OptimizedRoute | undefined => {
    return queryClient.getQueryData(['currentRoute']);
  };

  return {
    searchRoute,
    clearRoute,
    getCurrentRoute,
    isLoading: routeSearch.isPending || stopRouteSearch.isPending,
    error: routeSearch.error || stopRouteSearch.error,
    isSuccess: routeSearch.isSuccess || stopRouteSearch.isSuccess,
  };
};

// Performance tracking hook
export const usePerformanceMetrics = () => {
  const queryClient = useQueryClient();

  const trackSearchTime = (startTime: number, endTime: number) => {
    const searchTime = endTime - startTime;
    console.log(`[Performance] Route search took ${searchTime}ms`);
    
    // Store metrics for analytics
    queryClient.setQueryData(['performanceMetrics'], (old: any) => ({
      ...old,
      lastSearchTime: searchTime,
      averageSearchTime: old?.averageSearchTime 
        ? (old.averageSearchTime + searchTime) / 2 
        : searchTime,
      searchCount: (old?.searchCount || 0) + 1,
    }));
  };

  const getMetrics = () => {
    return queryClient.getQueryData(['performanceMetrics']);
  };

  return {
    trackSearchTime,
    getMetrics,
  };
};