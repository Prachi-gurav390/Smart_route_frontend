import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Search, MapPin, Clock, DollarSign, RotateCcw, Loader2 } from 'lucide-react';
import type { SearchFormData, Coordinates, OptimizationType } from '../../types';
import { LocationInput } from './LocationInput';

interface SearchFormProps {
  onSearch: (data: SearchFormData) => void;
  isLoading?: boolean;
  initialData?: Partial<SearchFormData>;
}

interface FormData {
  startLocation: string;
  endLocation: string;
  optimizeFor: OptimizationType;
}

export const SearchForm: React.FC<SearchFormProps> = ({ 
  onSearch, 
  isLoading = false,
  initialData 
}) => {
  const [startCoords, setStartCoords] = useState<Coordinates | undefined>(initialData?.startCoords);
  const [endCoords, setEndCoords] = useState<Coordinates | undefined>(initialData?.endCoords);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<FormData>({
    defaultValues: {
      startLocation: initialData?.startLocation || '',
      endLocation: initialData?.endLocation || '',
      optimizeFor: initialData?.optimizeFor || 'time',
    }
  });

  const optimizeFor = watch('optimizeFor');

  const optimizationOptions = [
    {
      value: 'time' as const,
      label: 'Fastest',
      icon: <Clock className="h-4 w-4" />,
      description: 'Minimize travel time',
      color: 'border-blue-500 bg-blue-50 text-blue-700'
    },
    {
      value: 'cost' as const,
      label: 'Cheapest',
      icon: <DollarSign className="h-4 w-4" />,
      description: 'Minimize fare cost',
      color: 'border-green-500 bg-green-50 text-green-700'
    },
    {
      value: 'transfers' as const,
      label: 'Fewer Transfers',
      icon: <RotateCcw className="h-4 w-4" />,
      description: 'Minimize transfers',
      color: 'border-purple-500 bg-purple-50 text-purple-700'
    }
  ];

  const onSubmit = (data: FormData) => {
    if (!startCoords || !endCoords) {
      console.error('Missing coordinates for search');
      return;
    }

    const searchData: SearchFormData = {
      startLocation: data.startLocation,
      endLocation: data.endLocation,
      startCoords,
      endCoords,
      optimizeFor: data.optimizeFor,
    };

    onSearch(searchData);
  };

  const handleLocationSelect = (type: 'start' | 'end', location: string, coords: Coordinates) => {
    if (type === 'start') {
      setValue('startLocation', location);
      setStartCoords(coords);
    } else {
      setValue('endLocation', location);
      setEndCoords(coords);
    }
  };

  const handleSwapLocations = () => {
    const currentStart = watch('startLocation');
    const currentEnd = watch('endLocation');
    
    setValue('startLocation', currentEnd);
    setValue('endLocation', currentStart);
    
    const tempCoords = startCoords;
    setStartCoords(endCoords);
    setEndCoords(tempCoords);
  };

  const isFormValid = startCoords && endCoords && !isLoading;

  return (
    <form 
      onSubmit={handleSubmit(onSubmit)} 
      className="space-y-6"
    >
      {/* Location Inputs */}
      <div className="space-y-4">
        <div className="relative">
          <label 
            className="block text-sm font-medium text-gray-700 mb-2"
            style={{ pointerEvents: 'none' }}
          >
            From
          </label>
          <LocationInput
            placeholder="Enter starting location"
            value={watch('startLocation')}
            onLocationSelect={(location, coords) => handleLocationSelect('start', location, coords)}
            error={errors.startLocation?.message}
            icon={<MapPin className="h-4 w-4 text-green-500" />}
          />
        </div>

        {/* Swap button */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleSwapLocations}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors duration-200"
            disabled={isLoading}
          >
            <RotateCcw className="h-4 w-4 text-gray-600" />
          </button>
        </div>

        <div className="relative">
          <label 
            className="block text-sm font-medium text-gray-700 mb-2"
            style={{ pointerEvents: 'none' }}
          >
            To
          </label>
          <LocationInput
            placeholder="Enter destination"
            value={watch('endLocation')}
            onLocationSelect={(location, coords) => handleLocationSelect('end', location, coords)}
            error={errors.endLocation?.message}
            icon={<MapPin className="h-4 w-4 text-red-500" />}
          />
        </div>
      </div>

      {/* Optimization Options */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Optimize for
        </label>
        <div className="space-y-2">
          {optimizationOptions.map((option) => (
            <label key={option.value} className="flex items-center cursor-pointer">
              <input
                type="radio"
                value={option.value}
                {...register('optimizeFor')}
                className="sr-only"
              />
              <div 
                className={`flex items-center w-full p-3 border-2 rounded-lg transition-all duration-200 ${
                  optimizeFor === option.value 
                    ? option.color 
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-3 flex-1">
                  {option.icon}
                  <div>
                    <div className="font-medium">{option.label}</div>
                    <div className="text-xs text-gray-500">{option.description}</div>
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 ${
                  optimizeFor === option.value 
                    ? 'border-current bg-current' 
                    : 'border-gray-300'
                }`}>
                  {optimizeFor === option.value && (
                    <div className="w-full h-full bg-white rounded-full scale-50" />
                  )}
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Search Button */}
      <button
        type="submit"
        disabled={!isFormValid}
        className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
          isFormValid
            ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm hover:shadow-md'
            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Finding Routes...</span>
          </>
        ) : (
          <>
            <Search className="h-4 w-4" />
            <span>Find Route</span>
          </>
        )}
      </button>

      {/* Validation Messages */}
      {(!startCoords || !endCoords) && (
        <div className="text-sm text-gray-500 text-center">
          Please select both starting location and destination to search for routes
        </div>
      )}
    </form>
  );
};