import React, { useMemo } from 'react';
import { MapContainer as LeafletMapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import type { LatLngTuple } from 'leaflet';
import L from 'leaflet';
import type { OptimizedRoute, SearchFormData, Marker as MarkerType } from '../../types';
import { MapPin, Navigation, Clock, DollarSign } from 'lucide-react';
import { MapErrorBoundary } from './MapErrorBoundary';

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

interface MapContainerProps {
  route?: OptimizedRoute | null;
  searchData?: SearchFormData | null;
  isLoading?: boolean;
  className?: string;
}

// Bangalore center coordinates
const BANGALORE_CENTER: LatLngTuple = [12.9716, 77.5946];
const DEFAULT_ZOOM = 12;

// Custom marker icons
const createMarkerIcon = (color: string, icon: string) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 12px;
        font-weight: bold;
      ">
        ${icon}
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });
};

const startIcon = createMarkerIcon('#10b981', '🏁');
const endIcon = createMarkerIcon('#ef4444', '🏁');
const stopIcon = createMarkerIcon('#3b82f6', '🚌');

export const MapContainer: React.FC<MapContainerProps> = ({ 
  route, 
  searchData, 
  isLoading = false,
  className = "w-full h-full"
}) => {
  // Create a stable key based on actual data changes
  const mapKey = useMemo(() => {
    const hasCoords = !!(searchData?.startCoords && searchData?.endCoords);
    const routeId = route ? 'with-route' : 'no-route';
    return `map-${hasCoords ? 'with-coords' : 'no-coords'}-${routeId}`;
  }, [searchData?.startCoords, searchData?.endCoords, route]);

  // Calculate map data using useMemo to prevent unnecessary re-calculations
  const mapData = useMemo(() => {
    const newMarkers: MarkerType[] = [];
    let newRoutePath: LatLngTuple[] = [];
    let bounds: LatLngTuple[] = [];
    let center: LatLngTuple = BANGALORE_CENTER;
    let zoom = DEFAULT_ZOOM;

    // Add start and end markers if coordinates exist
    if (searchData?.startCoords) {
      const startMarker: MarkerType = {
        id: 'start',
        position: [searchData.startCoords.lat, searchData.startCoords.lon],
        type: 'start',
        label: searchData.startLocation || 'Start'
      };
      newMarkers.push(startMarker);
      bounds.push(startMarker.position);
    }

    if (searchData?.endCoords) {
      const endMarker: MarkerType = {
        id: 'end',
        position: [searchData.endCoords.lat, searchData.endCoords.lon],
        type: 'end',
        label: searchData.endLocation || 'End'
      };
      newMarkers.push(endMarker);
      bounds.push(endMarker.position);
    }

    // Add route path if route exists
    if (route && searchData?.startCoords && searchData?.endCoords) {
      newRoutePath = [
        [searchData.startCoords.lat, searchData.startCoords.lon],
        [searchData.endCoords.lat, searchData.endCoords.lon]
      ];
    }

    // Auto-fit map to bounds if we have markers
    if (bounds.length > 0) {
      if (bounds.length === 1) {
        center = bounds[0];
        zoom = 15;
      } else {
        // Calculate center of bounds
        const centerLat = bounds.reduce((sum, pos) => sum + pos[0], 0) / bounds.length;
        const centerLon = bounds.reduce((sum, pos) => sum + pos[1], 0) / bounds.length;
        center = [centerLat, centerLon];
        zoom = 13;
      }
    }

    return {
      markers: newMarkers,
      routePath: newRoutePath,
      center,
      zoom
    };
  }, [route, searchData]);

  const getMarkerIcon = (type: string) => {
    switch (type) {
      case 'start':
        return startIcon;
      case 'end':
        return endIcon;
      case 'stop':
        return stopIcon;
      default:
        return stopIcon;
    }
  };

  return (
    <div className={className}>
      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-2"></div>
            <div className="text-sm text-gray-600">Finding optimal route...</div>
          </div>
        </div>
      )}
      
      <MapErrorBoundary>
        <LeafletMapContainer
        key={mapKey}
        center={mapData.center}
        zoom={mapData.zoom}
        style={{ height: '100%', width: '100%' }}
        className="leaflet-container"
        scrollWheelZoom={true}
        doubleClickZoom={true}
        dragging={true}
        touchZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Markers */}
        {mapData.markers.map((marker) => (
          <Marker
            key={marker.id}
            position={marker.position}
            icon={getMarkerIcon(marker.type)}
          >
            <Popup>
              <div className="p-2">
                <div className="font-semibold text-gray-900 mb-1">
                  {marker.label}
                </div>
                <div className="text-sm text-gray-600">
                  {marker.position[0].toFixed(6)}, {marker.position[1].toFixed(6)}
                </div>
                {marker.type === 'start' && (
                  <div className="text-xs text-green-600 mt-1">Starting Point</div>
                )}
                {marker.type === 'end' && (
                  <div className="text-xs text-red-600 mt-1">Destination</div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Route path */}
        {mapData.routePath.length > 1 && (
          <Polyline
            positions={mapData.routePath}
            color="#3b82f6"
            weight={4}
            opacity={0.7}
          />
        )}
        </LeafletMapContainer>
      </MapErrorBoundary>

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