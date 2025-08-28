import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X } from 'lucide-react';

const StopSelector = ({ 
  nodes = [], 
  selectedStop = null, 
  onStopSelect = () => {}, 
  placeholder = "Search stops...",
  label = "Stop",
  className = ""
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredStops, setFilteredStops] = useState([]);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Filter stops based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredStops(nodes.slice(0, 50)); // Show first 50 stops when no search
    } else {
      const filtered = nodes.filter(stop => 
        stop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stop.id.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 20); // Show max 20 results
      setFilteredStops(filtered);
    }
  }, [searchTerm, nodes]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleStopSelect = (stop) => {
    onStopSelect(stop);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = () => {
    onStopSelect(null);
    setSearchTerm('');
  };

  const getStopTypeColor = (stopId) => {
    const prefix = stopId[0];
    switch (prefix) {
      case 'M': return 'text-amber-600 bg-amber-50'; // Metro
      case 'B': return 'text-green-600 bg-green-50';  // Bus
      case 'P': return 'text-blue-600 bg-blue-50';    // Platform
      case 'T': return 'text-purple-600 bg-purple-50'; // Tech/Terminal
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStopTypeLabel = (stopId) => {
    const prefix = stopId[0];
    switch (prefix) {
      case 'M': return 'Metro';
      case 'B': return 'Bus';
      case 'P': return 'Platform';
      case 'T': return 'Terminal';
      default: return 'Stop';
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      
      {/* Selected Stop Display */}
      {selectedStop ? (
        <div className="flex items-center justify-between p-3 bg-white border border-gray-300 rounded-md shadow-sm">
          <div className="flex items-center space-x-3">
            <MapPin className="h-4 w-4 text-gray-400" />
            <div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs rounded-md font-medium ${getStopTypeColor(selectedStop.id)}`}>
                  {getStopTypeLabel(selectedStop.id)}
                </span>
                <span className="font-mono text-sm text-gray-600">{selectedStop.id}</span>
              </div>
              <div className="text-sm text-gray-900 mt-1">{selectedStop.name}</div>
            </div>
          </div>
          <button
            onClick={handleClear}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Clear selection"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        /* Search Input */
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsOpen(true)}
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
          <Search className="h-5 w-5 text-gray-400 absolute left-3 top-3.5" />
        </div>
      )}

      {/* Dropdown */}
      {isOpen && !selectedStop && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-80 overflow-y-auto">
          {filteredStops.length > 0 ? (
            <div className="py-1">
              {filteredStops.map((stop) => (
                <button
                  key={stop.id}
                  onClick={() => handleStopSelect(stop)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className={`px-2 py-1 text-xs rounded-md font-medium ${getStopTypeColor(stop.id)}`}>
                          {getStopTypeLabel(stop.id)}
                        </span>
                        <span className="font-mono text-xs text-gray-500">{stop.id}</span>
                      </div>
                      <div className="text-sm text-gray-900 truncate">{stop.name}</div>
                      {stop.connections_count && (
                        <div className="text-xs text-gray-500 mt-1">
                          {stop.connections_count} connections
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="py-6 px-4 text-center text-gray-500">
              <Search className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p>No stops found matching "{searchTerm}"</p>
              <p className="text-xs mt-1">Try searching by stop name or ID (e.g., "MG Road" or "M006")</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StopSelector;