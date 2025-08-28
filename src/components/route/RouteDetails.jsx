import React from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  DollarSign, 
  RotateCcw, 
  MapPin, 
  ArrowRight,
  Bus,
  Train,
  FootprintsIcon,
  Navigation
} from 'lucide-react';

const RouteDetails = ({ route, searchAttempted = false, startStop = null, endStop = null, className = "" }) => {
  // Show "No route exists" message when search was attempted but no route found
  if (!route && searchAttempted && startStop && endStop) {
    return (
      <div className={`bg-red-50 rounded-lg p-6 border border-red-200 ${className}`}>
        <div className="text-center text-red-600">
          <Navigation className="h-12 w-12 mx-auto mb-4 text-red-400" />
          <h3 className="text-lg font-semibold mb-2">No Route Exists</h3>
          <p className="mb-4">
            No route could be found between <strong>{startStop.name}</strong> and <strong>{endStop.name}</strong>
          </p>
          <div className="bg-white rounded-lg p-4 mb-4">
            <div className="flex items-center justify-center space-x-4 text-sm">
              <div className="text-center">
                <div className="font-mono text-blue-600 font-bold">{startStop.id}</div>
                <div className="text-gray-600">{startStop.name}</div>
              </div>
              <div className="text-red-400 text-xl">❌</div>
              <div className="text-center">
                <div className="font-mono text-blue-600 font-bold">{endStop.id}</div>
                <div className="text-gray-600">{endStop.name}</div>
              </div>
            </div>
          </div>
          <div className="text-sm text-red-700 bg-red-100 rounded-lg p-3">
            <p><strong>Possible reasons:</strong></p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-left">
              <li>The destination stop may not be connected to the transport network</li>
              <li>There might be no available routes between these locations</li>
              <li>One or both stops might be isolated from the main network</li>
            </ul>
          </div>
          <p className="text-xs text-red-600 mt-3">
            Try selecting different start and end points to find an available route.
          </p>
        </div>
      </div>
    );
  }

  // Show default "no route selected" message when no search attempted yet
  if (!route) {
    return (
      <div className={`bg-gray-50 rounded-lg p-6 text-center text-gray-500 ${className}`}>
        <Navigation className="h-8 w-8 mx-auto mb-2 text-gray-400" />
        <p>No route selected</p>
        <p className="text-sm">Find a route to see detailed directions</p>
      </div>
    );
  }

  const getRouteIcon = (routeType) => {
    switch (routeType) {
      case 'metro':
        return <Train className="h-4 w-4" />;
      case 'bus':
        return <Bus className="h-4 w-4" />;
      case 'walking':
        return <FootprintsIcon className="h-4 w-4" />;
      default:
        return <Bus className="h-4 w-4" />;
    }
  };

  const getRouteColor = (routeType) => {
    switch (routeType) {
      case 'metro':
        return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'bus':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'walking':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-lg shadow-sm border ${className}`}
    >
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 flex items-center">
            <Navigation className="h-5 w-5 mr-2 text-blue-600" />
            Route Details
          </h3>
          <div className="text-sm text-gray-500">
            {route.segments.length} segment{route.segments.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="border-b p-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Clock className="h-4 w-4 text-blue-600 mr-1" />
              <span className="font-semibold text-lg text-gray-900">
                {Math.round(route.total_time)}
              </span>
              <span className="text-sm text-gray-600 ml-1">min</span>
            </div>
            <div className="text-xs text-gray-600">Total Time</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <DollarSign className="h-4 w-4 text-green-600 mr-1" />
              <span className="font-semibold text-lg text-gray-900">
                ₹{route.total_cost.toFixed(0)}
              </span>
            </div>
            <div className="text-xs text-gray-600">Total Cost</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <RotateCcw className="h-4 w-4 text-purple-600 mr-1" />
              <span className="font-semibold text-lg text-gray-900">
                {route.transfers}
              </span>
            </div>
            <div className="text-xs text-gray-600">Transfers</div>
          </div>
        </div>
      </div>

      {/* Step-by-step Directions */}
      <div className="p-4">
        <h4 className="font-medium text-gray-900 mb-3">Directions</h4>
        <div className="space-y-3">
          {route.segments.map((segment, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`border rounded-lg p-3 ${getRouteColor(segment.route_type)}`}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-0.5">
                  {getRouteIcon(segment.route_type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-medium text-sm">
                      {segment.route_name || `${segment.route_type.charAt(0).toUpperCase() + segment.route_type.slice(1)} ${segment.route_id}`}
                    </div>
                    <div className="flex items-center text-xs text-gray-600 space-x-2">
                      <span>{segment.time} min</span>
                      <span>•</span>
                      <span>₹{segment.cost}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-700">
                    <span className="font-mono text-xs bg-white px-2 py-1 rounded">
                      {segment.from_stop}
                    </span>
                    <ArrowRight className="h-3 w-3 mx-2 text-gray-400" />
                    <span className="font-mono text-xs bg-white px-2 py-1 rounded">
                      {segment.to_stop}
                    </span>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-600">
                    <div className="flex items-center space-x-4">
                      <span>From: {segment.from_stop_name}</span>
                      <span>To: {segment.to_stop_name}</span>
                    </div>
                  </div>
                  
                  {segment.boarding_time > 0 && (
                    <div className="mt-1 text-xs text-orange-600">
                      + {segment.boarding_time} min boarding{segment.transfer_time > 0 ? '/transfer' : ''} time
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Additional Info */}
      {(route.walking_time > 0 || route.co2_saved_kg) && (
        <div className="border-t p-4 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {route.walking_time > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-gray-600 flex items-center">
                  <FootprintsIcon className="h-3 w-3 mr-1" />
                  Walking Time:
                </span>
                <span className="font-medium">{route.walking_time} min</span>
              </div>
            )}
            
            {route.total_distance_km > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-gray-600 flex items-center">
                  <MapPin className="h-3 w-3 mr-1" />
                  Distance:
                </span>
                <span className="font-medium">{route.total_distance_km.toFixed(1)} km</span>
              </div>
            )}
            
            {route.co2_saved_kg && (
              <div className="flex items-center justify-between">
                <span className="text-gray-600">CO₂ Saved:</span>
                <span className="font-medium text-green-600">{route.co2_saved_kg} kg</span>
              </div>
            )}
            
            {route.route_summary && (
              <div className="md:col-span-2">
                <span className="text-gray-600">Summary: </span>
                <span className="font-medium">{route.route_summary}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default RouteDetails;