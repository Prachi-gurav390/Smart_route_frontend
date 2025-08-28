import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { useStopSearch } from '../../hooks/useRouteSearch';
import type { Coordinates, Stop } from '../../types';
import { debounce } from '../../utils';

interface LocationInputProps {
  value: string;
  onLocationSelect: (location: string, coords: Coordinates) => void;
  placeholder?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const LocationInput: React.FC<LocationInputProps> = ({
  value,
  onLocationSelect,
  placeholder = "Enter location",
  error,
  icon
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSelectingSuggestion, setIsSelectingSuggestion] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const { data: searchResults, isLoading } = useStopSearch(searchQuery, 10);

  // Debounced search function
  const debouncedSearch = debounce((query: string) => {
    setSearchQuery(query);
  }, 300);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (inputValue.length >= 2) {
      debouncedSearch(inputValue);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
      setSearchQuery('');
    }
  }, [inputValue, debouncedSearch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      
      // Check if click is outside both input and suggestions
      const isClickOutsideInput = inputRef.current && !inputRef.current.contains(target);
      const isClickOutsideSuggestions = suggestionsRef.current && !suggestionsRef.current.contains(target);
      
      console.log('Click outside check:', { isClickOutsideInput, isClickOutsideSuggestions, target });
      
      // Don't hide suggestions if we're in the middle of selecting one
      if (isSelectingSuggestion) {
        console.log('Ignoring outside click - suggestion being selected');
        return;
      }
      
      // Only hide if click is outside both input AND suggestions
      if (isClickOutsideInput && isClickOutsideSuggestions) {
        console.log('Hiding suggestions due to outside click');
        setShowSuggestions(false);
      }
    };

    // Use capture phase to ensure we catch the event
    document.addEventListener('mousedown', handleClickOutside, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
    };
  }, [isSelectingSuggestion]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Input changed:', e.target.value);
    setInputValue(e.target.value);
  };

  const handleStopSelect = (stop: Stop) => {
    try {
      console.log('Selecting stop:', stop.name);
      setIsSelectingSuggestion(true);
      
      const location = stop.name;
      const coords: Coordinates = {
        lat: stop.latitude,
        lon: stop.longitude
      };

      setInputValue(location);
      setShowSuggestions(false);
      onLocationSelect(location, coords);
      
      // Reset the selection flag after a short delay
      setTimeout(() => {
        setIsSelectingSuggestion(false);
        inputRef.current?.blur();
      }, 200);
    } catch (error) {
      console.error('Error selecting stop:', error);
      setIsSelectingSuggestion(false);
    }
  };

  const handleInputFocus = (e: React.FocusEvent) => {
    e.preventDefault();
    
    if (inputValue.length >= 2) {
      setShowSuggestions(true);
    }
  };

  const handleInputClick = (e: React.MouseEvent) => {
    console.log('Input clicked!', { inputValue, target: e.target });
    e.preventDefault();
    e.stopPropagation();
    
    // Force focus on the input
    inputRef.current?.focus();
    
    if (inputValue.length >= 2) {
      setShowSuggestions(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
      inputRef.current?.blur();
    }
  };

  const suggestions = searchResults?.suggestions || [];

  return (
    <div className="relative" style={{ zIndex: 10, position: 'relative' }}>
      <div className="relative" style={{ zIndex: 20 }}>
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-30">
          {icon || <MapPin className="h-4 w-4 text-gray-400" />}
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onClick={handleInputClick}
          onMouseDown={(e) => e.stopPropagation()}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`input-field pl-10 pr-10 ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
          autoComplete="off"
          style={{ pointerEvents: 'auto', cursor: 'text', zIndex: 10 }}
        />
        
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none z-30">
          {isLoading ? (
            <Loader2 className="h-4 w-4 text-gray-400 animate-spin" />
          ) : (
            <Search className="h-4 w-4 text-gray-400" />
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}

      {/* Suggestions dropdown */}
      {showSuggestions && (
        <div
          ref={suggestionsRef}
          className="absolute z-[60] w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
          style={{ position: 'absolute', zIndex: 9999, pointerEvents: 'auto' }}
          onMouseDown={(e) => {
            console.log('Suggestions container mousedown');
            e.stopPropagation();
          }}
        >
          {isLoading && (
            <div className="p-4 text-center text-gray-500">
              <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" />
              Searching for stops...
            </div>
          )}

          {!isLoading && suggestions.length === 0 && searchQuery && (
            <div className="p-4 text-center text-gray-500">
              No stops found for "{searchQuery}"
            </div>
          )}

          {!isLoading && suggestions.length > 0 && (
            <div className="py-1">
              {suggestions.map((stop) => (
                <button
                  key={stop.stop_id}
                  type="button"
                  onMouseDown={(e) => {
                    console.log('Suggestion mousedown:', stop.name);
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    console.log('Suggestion clicked:', stop.name);
                    e.preventDefault();
                    e.stopPropagation();
                    handleStopSelect(stop);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors duration-150 cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <MapPin className="h-4 w-4 text-primary-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {stop.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {stop.latitude.toFixed(6)}, {stop.longitude.toFixed(6)}
                        {stop.distance_km && (
                          <span className="ml-2">
                            • {stop.distance_km.toFixed(2)}km away
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {!isLoading && suggestions.length > 0 && (
            <div className="border-t border-gray-100 px-4 py-2 text-xs text-gray-500">
              Select a stop from the list above
            </div>
          )}
        </div>
      )}
    </div>
  );
};