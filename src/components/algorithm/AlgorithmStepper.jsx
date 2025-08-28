import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipForward, SkipBack, Square, Clock, DollarSign, RotateCcw, XCircle } from 'lucide-react';

const AlgorithmStepper = ({ 
  steps = [],
  currentStepIndex = 0,
  isPlaying = false,
  playbackSpeed = 1000,
  onPlay = () => {},
  onPause = () => {},
  onStop = () => {},
  onNext = () => {},
  onPrevious = () => {},
  onSpeedChange = () => {},
  isLoading = false,
  className = ""
}) => {
  const currentStep = steps[currentStepIndex];

  const getActionIcon = (action) => {
    switch (action) {
      case 'initialize':
        return <Play className="h-4 w-4 text-blue-600" />;
      case 'process_node':
        return <Clock className="h-4 w-4 text-green-600" />;
      case 'add_neighbors':
        return <SkipForward className="h-4 w-4 text-purple-600" />;
      case 'found_destination':
        return <RotateCcw className="h-4 w-4 text-green-600" />;
      case 'skip_visited':
        return <SkipForward className="h-4 w-4 text-gray-400" />;
      case 'no_route_found':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'max_steps_reached':
        return <Clock className="h-4 w-4 text-orange-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'initialize':
        return 'bg-blue-50 border-blue-200';
      case 'process_node':
        return 'bg-green-50 border-green-200';
      case 'add_neighbors':
        return 'bg-purple-50 border-purple-200';
      case 'found_destination':
        return 'bg-green-100 border-green-300';
      case 'skip_visited':
        return 'bg-gray-50 border-gray-200';
      case 'no_route_found':
        return 'bg-red-50 border-red-200';
      case 'max_steps_reached':
        return 'bg-orange-50 border-orange-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!steps.length) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="text-center text-gray-500">
          <Clock className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p>No algorithm steps to display</p>
          <p className="text-sm">Run a route search to see the algorithm in action</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Dijkstra's Algorithm Steps</h3>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>Step {currentStepIndex + 1} of {steps.length}</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={isPlaying ? onPause : onPlay}
              className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              onClick={onStop}
              className="flex items-center justify-center w-8 h-8 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            >
              <Square className="h-4 w-4" />
            </button>
            <button
              onClick={onPrevious}
              disabled={currentStepIndex === 0}
              className="flex items-center justify-center w-8 h-8 bg-gray-200 text-gray-600 rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={onNext}
              disabled={currentStepIndex >= steps.length - 1}
              className="flex items-center justify-center w-8 h-8 bg-gray-200 text-gray-600 rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-600">Speed:</label>
            <select
              value={playbackSpeed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="px-2 py-1 border border-gray-300 rounded text-sm"
            >
              <option value={2000}>0.5x</option>
              <option value={1000}>1x</option>
              <option value={500}>2x</option>
              <option value={250}>4x</option>
            </select>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Current Step */}
      <div className="p-4">
        <AnimatePresence mode="wait">
          {currentStep && (
            <motion.div
              key={currentStepIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className={`border rounded-lg p-4 ${getActionColor(currentStep.action)}`}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  {getActionIcon(currentStep.action)}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-1">
                    {currentStep.action.replace('_', ' ').toUpperCase()}
                  </h4>
                  <p className="text-sm text-gray-700 mb-3">
                    {currentStep.description}
                  </p>

                  {/* Step Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Current Node */}
                    <div>
                      <span className="font-medium text-gray-600">Current Node:</span>
                      <span className="ml-2 px-2 py-1 bg-white rounded text-blue-600 font-mono">
                        {currentStep.current_node}
                      </span>
                    </div>

                    {/* Path */}
                    <div>
                      <span className="font-medium text-gray-600">Current Path:</span>
                      <div className="ml-2 text-green-600 font-mono">
                        {currentStep.path.join(' → ')}
                      </div>
                    </div>

                    {/* Visited Nodes */}
                    {currentStep.visited && currentStep.visited.length > 0 && (
                      <div className="md:col-span-2">
                        <span className="font-medium text-gray-600">Visited Nodes:</span>
                        <div className="ml-2 flex flex-wrap gap-1 mt-1">
                          {currentStep.visited.map(node => (
                            <span
                              key={node}
                              className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-mono"
                            >
                              {node}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Priority Queue */}
                    {currentStep.priority_queue && currentStep.priority_queue.length > 0 && (
                      <div className="md:col-span-2">
                        <span className="font-medium text-gray-600">Priority Queue (Top 5):</span>
                        <div className="ml-2 mt-1 space-y-1">
                          {currentStep.priority_queue.slice(0, 5).map((item, index) => (
                            <div key={index} className="flex items-center justify-between bg-white rounded px-2 py-1">
                              <span className="font-mono text-xs">{item.node}</span>
                              <span className="text-xs text-gray-500">cost: {item.cost}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Final Result */}
                    {currentStep.found_destination && (
                      <div className="md:col-span-2 bg-green-100 rounded p-3 mt-2">
                        <div className="font-medium text-green-800 mb-2">🎉 Destination Found!</div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-green-700">Final Path:</span>
                            <div className="font-mono text-green-800">
                              {currentStep.final_path.join(' → ')}
                            </div>
                          </div>
                          <div>
                            <span className="text-green-700">Total Cost:</span>
                            <div className="font-mono text-green-800">
                              {currentStep.total_cost}
                            </div>
                          </div>
                          <div>
                            <span className="text-green-700">Transfers:</span>
                            <div className="font-mono text-green-800">
                              {currentStep.transfers}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* No Route Found */}
                    {currentStep.no_route_available && (
                      <div className="md:col-span-2 bg-red-100 rounded p-3 mt-2">
                        <div className="font-medium text-red-800 mb-2">❌ No Route Available</div>
                        <div className="text-sm text-red-700">
                          <p className="mb-2">The algorithm has explored all possible paths but could not find a route to the destination.</p>
                          <div className="bg-red-200 rounded p-2">
                            <p className="font-medium mb-1">Analysis Complete:</p>
                            <ul className="list-disc list-inside space-y-1 text-xs">
                              <li>All reachable nodes have been explored</li>
                              <li>No path exists in the current network topology</li>
                              <li>The destination may be isolated or disconnected</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Max Steps Reached */}
                    {currentStep.action === 'max_steps_reached' && (
                      <div className="md:col-span-2 bg-orange-100 rounded p-3 mt-2">
                        <div className="font-medium text-orange-800 mb-2">⏰ Visualization Limit Reached</div>
                        <div className="text-sm text-orange-700">
                          <p className="mb-2">The visualization has reached the maximum number of steps for display purposes.</p>
                          <div className="bg-orange-200 rounded p-2">
                            <p className="text-xs"><strong>Note:</strong> {currentStep.note || "The actual pathfinding algorithm continues beyond this limit and may still find a valid route."}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Algorithm Stats */}
      <div className="border-t p-4 bg-gray-50">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="font-medium text-gray-900">{steps.length}</div>
            <div className="text-gray-600">Total Steps</div>
          </div>
          <div className="text-center">
            <div className="font-medium text-gray-900">
              {currentStep ? currentStep.visited.length : 0}
            </div>
            <div className="text-gray-600">Nodes Visited</div>
          </div>
          <div className="text-center">
            <div className="font-medium text-gray-900">
              {currentStep && currentStep.priority_queue ? currentStep.priority_queue.length : 0}
            </div>
            <div className="text-gray-600">Queue Size</div>
          </div>
          <div className="text-center">
            <div className="font-medium text-gray-900">
              {currentStep && currentStep.found_destination ? '✅' : '⏳'}
            </div>
            <div className="text-gray-600">Status</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlgorithmStepper;