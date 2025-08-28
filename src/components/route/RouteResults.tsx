import React from 'react';
import { 
  Clock, 
  DollarSign, 
  RotateCcw, 
  MapPin, 
  Navigation,
  Leaf,
  Flame,
  X,
  ChevronRight
} from 'lucide-react';
import type { OptimizedRoute, SearchFormData } from '../../types';
import { 
  formatTime, 
  formatCost, 
  formatDistance,
  getRouteTypeIcon,
  getRouteTypeColor,
  getRouteTypeName,
  formatEnvironmentalImpact,
  analyzeRoute
} from '../../utils';

interface RouteResultsProps {
  route: OptimizedRoute;
  searchData: SearchFormData | null;
  onClear: () => void;
}

export const RouteResults: React.FC<RouteResultsProps> = ({ route, onClear }) => {
  const analysis = analyzeRoute(route);
  const envImpact = formatEnvironmentalImpact(route);

  return (
    <div className="divide-y divide-gray-200">
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Route Found</h3>
          <button
            onClick={onClear}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Route Summary */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 text-lg font-bold text-blue-600">
              <Clock className="h-4 w-4" />
              <span>{formatTime(route.total_time)}</span>
            </div>
            <div className="text-xs text-gray-500">Total Time</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 text-lg font-bold text-green-600">
              <DollarSign className="h-4 w-4" />
              <span>{formatCost(route.total_cost)}</span>
            </div>
            <div className="text-xs text-gray-500">Total Cost</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 text-lg font-bold text-purple-600">
              <RotateCcw className="h-4 w-4" />
              <span>{route.transfers}</span>
            </div>
            <div className="text-xs text-gray-500">Transfers</div>
          </div>
        </div>

        {/* Route description */}
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-sm text-gray-700">{route.route_summary}</p>
        </div>
      </div>

      {/* Route Segments */}
      <div className="p-6 py-4">
        <h4 className="font-medium text-gray-900 mb-3">Route Details</h4>
        <div className="space-y-3">
          {route.segments.map((segment, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                style={{ backgroundColor: getRouteTypeColor(segment.route_type) }}
              >
                {getRouteTypeIcon(segment.route_type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900">
                    {getRouteTypeName(segment.route_type)}
                  </span>
                  {segment.route_name && (
                    <span className="text-sm text-gray-600">
                      {segment.route_name}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center space-x-1 text-sm text-gray-500">
                  <span>{segment.from_stop_name}</span>
                  <ChevronRight className="h-3 w-3" />
                  <span>{segment.to_stop_name}</span>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {formatTime(segment.time)}
                </div>
                <div className="text-xs text-gray-500">
                  {formatCost(segment.cost)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Environmental Impact */}
      {(route.co2_saved_kg || route.calories_burned) && (
        <div className="p-6 py-4">
          <h4 className="font-medium text-gray-900 mb-3">Environmental Impact</h4>
          <div className="grid grid-cols-2 gap-4">
            {route.co2_saved_kg && (
              <div className="flex items-center space-x-2 p-3 bg-green-50 rounded-lg">
                <Leaf className="h-5 w-5 text-green-600" />
                <div>
                  <div className="font-medium text-green-900">
                    {envImpact.co2.value.toFixed(2)} kg CO₂
                  </div>
                  <div className="text-xs text-green-700">Saved vs car</div>
                </div>
              </div>
            )}
            
            {route.calories_burned && (
              <div className="flex items-center space-x-2 p-3 bg-orange-50 rounded-lg">
                <Flame className="h-5 w-5 text-orange-600" />
                <div>
                  <div className="font-medium text-orange-900">
                    {envImpact.calories.value} cal
                  </div>
                  <div className="text-xs text-orange-700">Burned walking</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Route Analysis */}
      <div className="p-6 py-4">
        <h4 className="font-medium text-gray-900 mb-3">Journey Analysis</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Walking Distance:</span>
            <span className="font-medium">{formatDistance(route.total_distance_km)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Walking Time:</span>
            <span className="font-medium">{formatTime(route.walking_time)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Transport Modes:</span>
            <span className="font-medium">{analysis.transportModes.join(', ')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Total Stops:</span>
            <span className="font-medium">{analysis.totalStops}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-6 pt-4">
        <div className="grid grid-cols-2 gap-3">
          <button className="btn-secondary text-sm">
            <Navigation className="h-4 w-4 mr-2" />
            Directions
          </button>
          <button className="btn-secondary text-sm">
            <MapPin className="h-4 w-4 mr-2" />
            Save Route
          </button>
        </div>
      </div>
    </div>
  );
};