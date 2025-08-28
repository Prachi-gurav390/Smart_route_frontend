import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { OptimizedRoute, SearchFormData } from '../../types';
import { MapPin, Navigation, Clock, DollarSign } from 'lucide-react';

// Fix for default markers
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

interface SimpleMapContainerProps {
  route?: OptimizedRoute | null;
  searchData?: SearchFormData | null;
  isLoading?: boolean;
  className?: string;
}

const BANGALORE_CENTER: [number, number] = [12.9716, 77.5946];
const DEFAULT_ZOOM = 12;

// Custom marker icons
const createCustomIcon = (color: string) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 1px 3px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

const startIcon = createCustomIcon('#10b981');
const endIcon = createCustomIcon('#ef4444');

export const SimpleMapContainer: React.FC<SimpleMapContainerProps> = ({
  route,
  searchData,
  isLoading = false,
  className = "w-full h-full"
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylineRef = useRef<L.Polyline | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    try {
      // Create map instance
      mapInstanceRef.current = L.map(mapRef.current, {
        center: BANGALORE_CENTER,
        zoom: DEFAULT_ZOOM,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        dragging: true,
        touchZoom: true,
      });

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstanceRef.current);

    } catch (error) {
      console.error('Error initializing map:', error);
    }

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update map with search data and route
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers and polylines
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];
    
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    const bounds: L.LatLngBounds = L.latLngBounds([]);
    let hasPoints = false;

    // Add start marker
    if (searchData?.startCoords) {
      const startMarker = L.marker(
        [searchData.startCoords.lat, searchData.startCoords.lon],
        { icon: startIcon }
      ).addTo(mapInstanceRef.current);
      
      startMarker.bindPopup(`
        <div>
          <strong>${searchData.startLocation || 'Start'}</strong><br>
          <small>${searchData.startCoords.lat.toFixed(6)}, ${searchData.startCoords.lon.toFixed(6)}</small>
        </div>
      `);
      
      markersRef.current.push(startMarker);
      bounds.extend([searchData.startCoords.lat, searchData.startCoords.lon]);
      hasPoints = true;
    }

    // Add end marker
    if (searchData?.endCoords) {
      const endMarker = L.marker(
        [searchData.endCoords.lat, searchData.endCoords.lon],
        { icon: endIcon }
      ).addTo(mapInstanceRef.current);
      
      endMarker.bindPopup(`
        <div>
          <strong>${searchData.endLocation || 'End'}</strong><br>
          <small>${searchData.endCoords.lat.toFixed(6)}, ${searchData.endCoords.lon.toFixed(6)}</small>
        </div>
      `);
      
      markersRef.current.push(endMarker);
      bounds.extend([searchData.endCoords.lat, searchData.endCoords.lon]);
      hasPoints = true;
    }

    // Add route polyline
    if (route && searchData?.startCoords && searchData?.endCoords) {
      const routePoints: L.LatLng[] = [
        L.latLng(searchData.startCoords.lat, searchData.startCoords.lon),
        L.latLng(searchData.endCoords.lat, searchData.endCoords.lon)
      ];
      
      polylineRef.current = L.polyline(routePoints, {
        color: '#3b82f6',
        weight: 4,
        opacity: 0.7
      }).addTo(mapInstanceRef.current);
    }

    // Fit map to bounds
    if (hasPoints && bounds.isValid()) {
      try {
        mapInstanceRef.current.fitBounds(bounds, { padding: [20, 20] });
      } catch (error) {
        console.error('Error fitting bounds:', error);
      }
    }
  }, [searchData, route]);

  return (
    <div className={className} style={{ pointerEvents: 'auto' }}>
      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-2"></div>
            <div className="text-sm text-gray-600">Finding optimal route...</div>
          </div>
        </div>
      )}
      
      <div ref={mapRef} className="w-full h-full rounded-lg" />

      {/* Map overlay with route info */}
      {route && (
        <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-xs z-40">
          <div className="flex items-center space-x-2 mb-2">
            <Navigation className="h-4 w-4 text-primary-600" />
            <span className="font-semibold text-gray-900">Route Summary</span>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1 text-gray-600">
                <Clock className="h-3 w-3" />
                <span>Time:</span>
              </div>
              <span className="font-medium">{Math.round(route.total_time)} min</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1 text-gray-600">
                <DollarSign className="h-3 w-3" />
                <span>Cost:</span>
              </div>
              <span className="font-medium">₹{route.total_cost.toFixed(0)}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Transfers:</span>
              <span className="font-medium">{route.transfers}</span>
            </div>
          </div>
        </div>
      )}

      {/* Instructions overlay */}
      {!route && !isLoading && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-4 z-40">
          <div className="flex items-center space-x-2 text-gray-600">
            <MapPin className="h-4 w-4" />
            <span className="text-sm">Search for a route to see it on the map</span>
          </div>
        </div>
      )}
    </div>
  );
};