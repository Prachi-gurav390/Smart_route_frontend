import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  BarChart3, 
  GitBranch, 
  Clock, 
  DollarSign, 
  RotateCcw,
  Play,
  Eye,
  Pause,
  Settings,
  Info,
  Route
} from 'lucide-react';
import StaticGraphVisualization from '../graph/StaticGraphVisualization';
import AlgorithmStepper from '../algorithm/AlgorithmStepper';
import NetworkStats from '../graph/NetworkStats';
import RouteDetails from '../route/RouteDetails';
import StopSelector from '../common/StopSelector';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../../services/api';

const SmartRouteDashboard = () => {
  const [selectedStartNode, setSelectedStartNode] = useState(null);
  const [selectedEndNode, setSelectedEndNode] = useState(null);
  const [optimizeFor, setOptimizeFor] = useState('time');
  const [currentStep, setCurrentStep] = useState(null);
  const [algorithmSteps, setAlgorithmSteps] = useState([]);
  const [activeTab, setActiveTab] = useState('graph');
  const [searchMode, setSearchMode] = useState('visual'); // 'visual' or 'algorithm'
  const [foundRoute, setFoundRoute] = useState(null);
  const [routeSearchAttempted, setRouteSearchAttempted] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isAlgorithmPlaying, setIsAlgorithmPlaying] = useState(false);
  const [algorithmPlaybackSpeed, setAlgorithmPlaybackSpeed] = useState(1000);

  // Fetch graph data
  const { data: graphNodes, isLoading: nodesLoading } = useQuery({
    queryKey: ['graphNodes'],
    queryFn: () => api.get('/graph/nodes').then(res => res.data.nodes)
  });

  const { data: graphEdges, isLoading: edgesLoading } = useQuery({
    queryKey: ['graphEdges'],
    queryFn: () => api.get('/graph/edges').then(res => res.data.edges)
  });

  const { data: networkStats, isLoading: statsLoading } = useQuery({
    queryKey: ['networkStats'],
    queryFn: () => api.get('/graph/stats').then(res => res.data)
  });

  // Algorithm steps mutation
  const algorithmStepsMutation = useMutation({
    mutationFn: (params) => api.post('/graph/algorithm-steps', params).then(res => res.data.steps),
    onSuccess: (steps) => {
      setAlgorithmSteps(steps);
      setCurrentStepIndex(0);
      setCurrentStep(steps[0] || null);
      setIsAlgorithmPlaying(true); // Auto-start playback
      setActiveTab('graph'); // Show graph visualization immediately
    },
    onError: (error) => {
      console.log('Algorithm visualization failed:', error);
      // Create a single step to show that no route was found
      const noRouteStep = [{
        step: 0,
        action: "no_route_found",
        description: "No route exists between the selected stops",
        current_node: selectedStartNode,
        priority_queue: [],
        visited: [],
        path: [selectedStartNode],
        found_destination: false,
        no_route_available: true
      }];
      setAlgorithmSteps(noRouteStep);
      setCurrentStepIndex(0);
      setCurrentStep(noRouteStep[0]);
      setActiveTab('graph');
    }
  });

  // Algorithm playback effect
  useEffect(() => {
    let interval;
    if (isAlgorithmPlaying && algorithmSteps.length > 0 && currentStepIndex < algorithmSteps.length - 1) {
      interval = setInterval(() => {
        setCurrentStepIndex(prev => {
          const nextIndex = Math.min(prev + 1, algorithmSteps.length - 1);
          setCurrentStep(algorithmSteps[nextIndex]);
          return nextIndex;
        });
      }, algorithmPlaybackSpeed);
    } else if (currentStepIndex >= algorithmSteps.length - 1) {
      setIsAlgorithmPlaying(false); // Stop when reached end
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAlgorithmPlaying, currentStepIndex, algorithmSteps.length, algorithmPlaybackSpeed]);

  // Algorithm control functions
  const handleAlgorithmPlay = () => {
    if (currentStepIndex >= algorithmSteps.length - 1) {
      setCurrentStepIndex(0);
      setCurrentStep(algorithmSteps[0]);
    }
    setIsAlgorithmPlaying(true);
  };

  const handleAlgorithmPause = () => {
    setIsAlgorithmPlaying(false);
  };

  const handleAlgorithmStop = () => {
    setIsAlgorithmPlaying(false);
    setCurrentStepIndex(0);
    setCurrentStep(algorithmSteps[0] || null);
  };

  const handleAlgorithmNext = () => {
    if (currentStepIndex < algorithmSteps.length - 1) {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      setCurrentStep(algorithmSteps[nextIndex]);
    }
    setIsAlgorithmPlaying(false);
  };

  const handleAlgorithmPrevious = () => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      setCurrentStep(algorithmSteps[prevIndex]);
    }
    setIsAlgorithmPlaying(false);
  };

  // Route search mutation
  const routeSearchMutation = useMutation({
    mutationFn: (params) => api.post('/route/stops', params).then(res => res.data),
    onSuccess: (route) => {
      console.log('Route found:', route);
      setFoundRoute(route);
      setRouteSearchAttempted(true);
      setActiveTab('route');
    },
    onError: (error) => {
      console.log('No route found:', error);
      setFoundRoute(null); // Clear any previous route
      setRouteSearchAttempted(true); // Mark that we attempted a search but failed
      setActiveTab('route'); // Still show route tab to display "no route" message
    }
  });

  const handleNodeClick = (node) => {
    if (!selectedStartNode) {
      setSelectedStartNode(node.id);
    } else if (!selectedEndNode && node.id !== selectedStartNode) {
      setSelectedEndNode(node.id);
    } else {
      // Reset selection
      setSelectedStartNode(node.id);
      setSelectedEndNode(null);
    }
  };

  // Handlers for dropdown selection
  const handleStartStopSelect = (stop) => {
    setSelectedStartNode(stop?.id || null);
  };

  const handleEndStopSelect = (stop) => {
    setSelectedEndNode(stop?.id || null);
  };

  // Get node object from ID
  const getNodeById = (nodeId) => {
    return graphNodes?.find(node => node.id === nodeId) || null;
  };

  const handleRunAlgorithm = () => {
    if (selectedStartNode && selectedEndNode) {
      algorithmStepsMutation.mutate({
        start_stop_id: selectedStartNode,
        end_stop_id: selectedEndNode,
        optimize_for: optimizeFor
      });
    }
  };

  const handleSearchRoute = () => {
    if (selectedStartNode && selectedEndNode) {
      routeSearchMutation.mutate({
        start_stop_id: selectedStartNode,
        end_stop_id: selectedEndNode,
        optimize_for: optimizeFor
      });
    }
  };

  const clearSelection = () => {
    setSelectedStartNode(null);
    setSelectedEndNode(null);
    setCurrentStep(null);
    setAlgorithmSteps([]);
    setFoundRoute(null);
    setRouteSearchAttempted(false);
    setCurrentStepIndex(0);
    setIsAlgorithmPlaying(false);
  };

  const optimizationOptions = [
    {
      value: 'time',
      label: 'Fastest Route',
      icon: <Clock className="h-4 w-4" />,
      description: 'Minimize total travel time',
      color: 'text-blue-600'
    },
    {
      value: 'cost',
      label: 'Cheapest Route',
      icon: <DollarSign className="h-4 w-4" />,
      description: 'Minimize total fare cost',
      color: 'text-green-600'
    },
    {
      value: 'transfers',
      label: 'Fewest Transfers',
      icon: <RotateCcw className="h-4 w-4" />,
      description: 'Minimize number of transfers',
      color: 'text-purple-600'
    }
  ];

  // Get highlighted path for visualization
  const getHighlightedPath = () => {
    if (currentStep && currentStep.path) {
      return currentStep.path;
    }
    return [];
  };

  const isLoading = nodesLoading || edgesLoading || statsLoading;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              SmartRoute: Graph Algorithm Visualization
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Interactive visualization of Dijkstra's algorithm for public transport route optimization
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <div className="flex items-center space-x-2">
                <GitBranch className="h-4 w-4" />
                <span>Graph Theory & DSA</span>
              </div>
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Algorithm Visualization</span>
              </div>
              {/* <div className="flex items-center space-x-2">
                <Settings className="h-4 w-4" />
                <span>System Design</span>
              </div> */}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Dashboard */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Control Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search Controls */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Search className="h-5 w-5 mr-2 text-blue-600" />
                Route Planner
              </h3>
              
              {/* Node Selection */}
              <div className="space-y-4">
                <StopSelector
                  nodes={graphNodes || []}
                  selectedStop={getNodeById(selectedStartNode)}
                  onStopSelect={handleStartStopSelect}
                  placeholder="Search start stop..."
                  label="Start Stop"
                />
                
                <StopSelector
                  nodes={graphNodes || []}
                  selectedStop={getNodeById(selectedEndNode)}
                  onStopSelect={handleEndStopSelect}
                  placeholder="Search end stop..."
                  label="End Stop"
                />
                
                <div className="text-xs text-gray-500 bg-blue-50 p-3 rounded-lg">
                  <strong>💡 Tip:</strong> You can either click nodes on the graph or use the search dropdowns above to select stops.
                </div>

                {/* Optimization Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Optimize For
                  </label>
                  <div className="space-y-2">
                    {optimizationOptions.map((option) => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="radio"
                          name="optimization"
                          value={option.value}
                          checked={optimizeFor === option.value}
                          onChange={(e) => setOptimizeFor(e.target.value)}
                          className="mr-3"
                        />
                        <div className="flex items-center space-x-2">
                          <div className={option.color}>
                            {option.icon}
                          </div>
                          <div>
                            <div className="font-medium text-sm">{option.label}</div>
                            <div className="text-xs text-gray-600">{option.description}</div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 pt-4">
                  <button
                    onClick={handleRunAlgorithm}
                    disabled={!selectedStartNode || !selectedEndNode || algorithmStepsMutation.isPending}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Visualize Algorithm</span>
                  </button>
                  
                  <button
                    onClick={handleSearchRoute}
                    disabled={!selectedStartNode || !selectedEndNode || routeSearchMutation.isPending}
                    className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    <Search className="h-4 w-4" />
                    <span>Find Route</span>
                  </button>
                  
                  <button
                    onClick={clearSelection}
                    className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 flex items-center justify-center space-x-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Clear Selection</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <Info className="h-5 w-5 mr-2 text-blue-600" />
                How to Use
              </h3>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex items-start space-x-2">
                  <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold mt-0.5">1</div>
                  <span>Click any node on the graph to select as <strong>start point</strong></span>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold mt-0.5">2</div>
                  <span>Click another node to select as <strong>end point</strong></span>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold mt-0.5">3</div>
                  <span>Choose optimization strategy (time/cost/transfers)</span>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold mt-0.5">4</div>
                  <span><strong>Visualize Algorithm</strong> to see Dijkstra's step-by-step execution</span>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold mt-0.5">5</div>
                  <span><strong>Find Route</strong> to get detailed travel directions</span>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            {networkStats && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
                  Quick Stats
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nodes:</span>
                    <span className="font-medium">{networkStats.network_stats.total_nodes}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Edges:</span>
                    <span className="font-medium">{networkStats.network_stats.total_edges}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Routes:</span>
                    <span className="font-medium">{networkStats.network_stats.total_routes}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Density:</span>
                    <span className="font-medium">
                      {(2 * networkStats.network_stats.total_edges / 
                        (networkStats.network_stats.total_nodes * 
                         (networkStats.network_stats.total_nodes - 1)) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Main Visualization Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Tab Navigation */}
            <div className="bg-white rounded-xl shadow-sm border">
              <div className="border-b">
                <nav className="flex space-x-8 px-6">
                  <button
                    onClick={() => setActiveTab('graph')}
                    className={`py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === 'graph'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <GitBranch className="h-4 w-4" />
                      <span>Graph Visualization</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('algorithm')}
                    className={`py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === 'algorithm'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Play className="h-4 w-4" />
                      <span>Algorithm Steps</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('route')}
                    className={`py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === 'route'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Route className="h-4 w-4" />
                      <span>Route Details</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('stats')}
                    className={`py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === 'stats'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="h-4 w-4" />
                      <span>Network Analysis</span>
                    </div>
                  </button>
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'graph' && (
                  <div className="h-[600px] relative">
                    {isLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                      </div>
                    ) : (
                      <StaticGraphVisualization
                        nodes={graphNodes || []}
                        edges={graphEdges || []}
                        highlightedPath={getHighlightedPath()}
                        currentStep={currentStep}
                        onNodeClick={handleNodeClick}
                        className="w-full h-full"
                      />
                    )}

                    {/* Algorithm Controls Overlay */}
                    {algorithmSteps.length > 0 && (
                      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-4 z-50">
                        <h4 className="font-semibold text-sm mb-3">Algorithm Controls</h4>
                        <div className="flex items-center space-x-2 mb-3">
                          <button
                            onClick={isAlgorithmPlaying ? handleAlgorithmPause : handleAlgorithmPlay}
                            className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                          >
                            {isAlgorithmPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={handleAlgorithmStop}
                            className="flex items-center justify-center w-8 h-8 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                          <button
                            onClick={handleAlgorithmPrevious}
                            disabled={currentStepIndex === 0}
                            className="flex items-center justify-center w-8 h-8 bg-gray-200 text-gray-600 rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            ←
                          </button>
                          <button
                            onClick={handleAlgorithmNext}
                            disabled={currentStepIndex >= algorithmSteps.length - 1}
                            className="flex items-center justify-center w-8 h-8 bg-gray-200 text-gray-600 rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            →
                          </button>
                        </div>
                        <div className="text-xs text-gray-600">
                          <div className="mb-1">Step {currentStepIndex + 1} of {algorithmSteps.length}</div>
                          <div className="mb-2">{currentStep?.description || 'No description'}</div>
                          <select
                            value={algorithmPlaybackSpeed}
                            onChange={(e) => setAlgorithmPlaybackSpeed(Number(e.target.value))}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                          >
                            <option value={2000}>0.5x Speed</option>
                            <option value={1000}>1x Speed</option>
                            <option value={500}>2x Speed</option>
                            <option value={250}>4x Speed</option>
                          </select>
                        </div>
                      </div>
                    )}
                    
                    {/* Selection Info */}
                    {(selectedStartNode || selectedEndNode) && (
                      <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="space-y-2 text-sm">
                          {selectedStartNode && (
                            <div className="flex items-center space-x-2">
                              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              <span>Start: <span className="font-mono font-semibold">{selectedStartNode}</span></span>
                            </div>
                          )}
                          {selectedEndNode && (
                            <div className="flex items-center space-x-2">
                              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                              <span>End: <span className="font-mono font-semibold">{selectedEndNode}</span></span>
                            </div>
                          )}
                          {algorithmStepsMutation.isPending && (
                            <div className="flex items-center space-x-2 text-blue-600">
                              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                              <span className="font-medium">Running algorithm visualization...</span>
                            </div>
                          )}
                          {routeSearchMutation.isPending && (
                            <div className="flex items-center space-x-2 text-green-600">
                              <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                              <span className="font-medium">Finding optimal route...</span>
                            </div>
                          )}
                          {currentStep && (
                            <div className="flex items-center space-x-2 text-purple-600">
                              <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse"></div>
                              <span className="font-medium">Algorithm Step: {currentStep.action.replace('_', ' ')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'algorithm' && (
                  <AlgorithmStepper
                    steps={algorithmSteps}
                    currentStepIndex={currentStepIndex}
                    isPlaying={isAlgorithmPlaying}
                    playbackSpeed={algorithmPlaybackSpeed}
                    onPlay={handleAlgorithmPlay}
                    onPause={handleAlgorithmPause}
                    onStop={handleAlgorithmStop}
                    onNext={handleAlgorithmNext}
                    onPrevious={handleAlgorithmPrevious}
                    onSpeedChange={setAlgorithmPlaybackSpeed}
                    isLoading={algorithmStepsMutation.isPending}
                  />
                )}

                {activeTab === 'route' && (
                  <RouteDetails 
                    route={foundRoute}
                    searchAttempted={routeSearchAttempted}
                    startStop={getNodeById(selectedStartNode)}
                    endStop={getNodeById(selectedEndNode)}
                  />
                )}

                {activeTab === 'stats' && (
                  <NetworkStats 
                    stats={networkStats}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartRouteDashboard;