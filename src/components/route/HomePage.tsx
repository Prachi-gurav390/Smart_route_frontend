import React, { useState } from 'react';
import { SearchForm } from '../search/SearchForm';
import { SimpleMapContainer } from '../map/SimpleMapContainer';
import { RouteResults } from './RouteResults';
import { useRoutePlanning } from '../../hooks/useRouteSearch';
import type { SearchFormData, OptimizedRoute } from '../../types';
import { Clock, DollarSign, RotateCcw, MapPin, Zap } from 'lucide-react';

export const HomePage: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<OptimizedRoute | null>(null);
  const [searchData, setSearchData] = useState<SearchFormData | null>(null);
  const { searchRoute, isLoading, error } = useRoutePlanning();

  const handleSearch = async (formData: SearchFormData) => {
    if (!formData.startCoords || !formData.endCoords) {
      console.error('Missing coordinates for search');
      return;
    }

    try {
      setSearchData(formData);
      const routeRequest = {
        start: formData.startCoords,
        end: formData.endCoords,
        optimize_for: formData.optimizeFor,
      };

      const route = await searchRoute(routeRequest);
      setCurrentRoute(route);
    } catch (err) {
      console.error('Search failed:', err);
      setCurrentRoute(null);
    }
  };

  const handleClearRoute = () => {
    setCurrentRoute(null);
    setSearchData(null);
  };

  const optimizationOptions = [
    {
      value: 'time' as const,
      label: 'Fastest Route',
      icon: <Clock className="h-4 w-4" />,
      description: 'Minimize total travel time',
      color: 'text-blue-600'
    },
    {
      value: 'cost' as const,
      label: 'Cheapest Route',
      icon: <DollarSign className="h-4 w-4" />,
      description: 'Minimize total fare cost',
      color: 'text-green-600'
    },
    {
      value: 'transfers' as const,
      label: 'Fewest Transfers',
      icon: <RotateCcw className="h-4 w-4" />,
      description: 'Minimize number of transfers',
      color: 'text-purple-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Smart Public Transport Routing
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Find the optimal route for your journey with intelligent multi-modal transit planning
            </p>
            
            {/* Quick stats */}
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>67+ Transit Stops</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4" />
                <span>Sub-second Results</span>
              </div>
              <div className="flex items-center space-x-2">
                <RotateCcw className="h-4 w-4" />
                <span>Multi-modal Routes</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Search Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search Form */}
            <div 
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
              style={{ zIndex: 50, position: 'relative' }}
            >
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Plan Your Journey</h2>
              <SearchForm onSearch={handleSearch} isLoading={isLoading} />
            </div>

            {/* Optimization Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-md font-semibold text-gray-900 mb-4">Optimization Options</h3>
              <div className="space-y-3">
                {optimizationOptions.map((option) => (
                  <div key={option.value} className="flex items-start space-x-3">
                    <div className={`mt-0.5 ${option.color}`}>
                      {option.icon}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{option.label}</div>
                      <div className="text-sm text-gray-600">{option.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Route Results */}
            {currentRoute && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <RouteResults 
                  route={currentRoute} 
                  onClear={handleClearRoute}
                  searchData={searchData}
                />
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="text-red-800 font-medium mb-1">Search Failed</div>
                <div className="text-red-600 text-sm">{error.message}</div>
              </div>
            )}
          </div>

          {/* Map Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="h-[600px] lg:h-[700px]">
                <SimpleMapContainer 
                  route={currentRoute}
                  searchData={searchData}
                  isLoading={isLoading}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose SmartRoute?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Advanced algorithms and real-time data provide you with the most efficient transit solutions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Time Optimization</h3>
              <p className="text-gray-600 text-sm">Find the fastest route with minimal waiting and transfer times</p>
            </div>

            <div className="text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Cost Efficiency</h3>
              <p className="text-gray-600 text-sm">Discover the most economical routes to save money on transit</p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Transfer Minimization</h3>
              <p className="text-gray-600 text-sm">Reduce complexity with routes that minimize transfers</p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Real-time Tracking</h3>
              <p className="text-gray-600 text-sm">Get accurate, up-to-date transit information and directions</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};