import React from 'react';
import { motion } from 'framer-motion';
import { 
  Network, 
  GitBranch, 
  Clock, 
  BarChart3, 
  Zap, 
  MapPin,
  Route,
  TrendingUp
} from 'lucide-react';

const NetworkStats = ({ stats, className = "" }) => {
  if (!stats) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const { network_stats } = stats;

  // Calculate algorithm complexity estimates
  const getComplexityInfo = () => {
    const nodes = network_stats.total_nodes;
    const edges = network_stats.total_edges;
    
    return {
      time_complexity: `O((V + E) log V)`,
      space_complexity: `O(V)`,
      worst_case_operations: Math.ceil((nodes + edges) * Math.log2(nodes)),
      graph_density: ((2 * edges) / (nodes * (nodes - 1)) * 100).toFixed(1)
    };
  };

  const complexity = getComplexityInfo();

  const statCards = [
    {
      title: "Total Stops",
      value: network_stats.total_nodes,
      icon: <MapPin className="h-5 w-5" />,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "Total Connections",
      value: network_stats.total_edges,
      icon: <GitBranch className="h-5 w-5" />,
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      title: "Transit Routes",
      value: network_stats.total_routes,
      icon: <Route className="h-5 w-5" />,
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    },
    {
      title: "Avg Connections",
      value: network_stats.avg_connections_per_stop,
      icon: <BarChart3 className="h-5 w-5" />,
      color: "text-orange-600",
      bgColor: "bg-orange-50"
    }
  ];

  const complexityCards = [
    {
      title: "Time Complexity",
      value: complexity.time_complexity,
      description: "Dijkstra with binary heap",
      icon: <Clock className="h-5 w-5" />,
      color: "text-red-600"
    },
    {
      title: "Space Complexity",
      value: complexity.space_complexity,
      description: "Priority queue + visited set",
      icon: <Network className="h-5 w-5" />,
      color: "text-blue-600"
    },
    {
      title: "Graph Density",
      value: `${complexity.graph_density}%`,
      description: "Connectivity measure",
      icon: <TrendingUp className="h-5 w-5" />,
      color: "text-green-600"
    },
    {
      title: "Max Operations",
      value: complexity.worst_case_operations.toLocaleString(),
      description: "Worst case scenario",
      icon: <Zap className="h-5 w-5" />,
      color: "text-purple-600"
    }
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Network Statistics */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
          <Network className="h-5 w-5 mr-2 text-blue-600" />
          Network Statistics
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`${stat.bgColor} rounded-lg p-4`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className={stat.color}>
                  {stat.icon}
                </div>
                <div className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </div>
              </div>
              <div className="text-sm font-medium text-gray-700">
                {stat.title}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Algorithm Complexity */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
          Algorithm Complexity Analysis
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {complexityCards.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center mb-2">
                <div className={item.color}>
                  {item.icon}
                </div>
                <div className="ml-2 font-semibold text-gray-900 text-sm">
                  {item.title}
                </div>
              </div>
              <div className="text-lg font-bold text-gray-900 mb-1">
                {item.value}
              </div>
              <div className="text-xs text-gray-600">
                {item.description}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Route Type Distribution */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
          <Route className="h-5 w-5 mr-2 text-green-600" />
          Route Type Distribution
        </h3>
        <div className="space-y-3">
          {Object.entries(network_stats.route_type_distribution).map(([type, count], index) => {
            const percentage = (count / network_stats.total_routes * 100).toFixed(1);
            const colors = {
              bus: { bg: 'bg-blue-200', bar: 'bg-blue-600' },
              metro: { bg: 'bg-amber-200', bar: 'bg-amber-600' },
              train: { bg: 'bg-green-200', bar: 'bg-green-600' }
            };
            const color = colors[type] || { bg: 'bg-gray-200', bar: 'bg-gray-600' };
            
            return (
              <motion.div
                key={type}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="flex items-center"
              >
                <div className="w-20 text-sm font-medium text-gray-700 capitalize">
                  {type}
                </div>
                <div className="flex-1 mx-4">
                  <div className={`h-6 ${color.bg} rounded-full overflow-hidden`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ delay: 1 + index * 0.1, duration: 0.8 }}
                      className={`h-full ${color.bar} rounded-full`}
                    />
                  </div>
                </div>
                <div className="w-16 text-right">
                  <div className="text-sm font-bold text-gray-900">{count}</div>
                  <div className="text-xs text-gray-600">{percentage}%</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
          <Zap className="h-5 w-5 mr-2 text-yellow-600" />
          Performance Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Graph Type:</span>
              <span className="font-medium">
                {parseFloat(complexity.graph_density) > 50 ? 'Dense' : 'Sparse'} Weighted Directed
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Connectivity:</span>
              <span className="font-medium">
                {network_stats.avg_connections_per_stop > 5 ? 'High' : 'Moderate'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Search Efficiency:</span>
              <span className="font-medium">
                {network_stats.total_nodes < 100 ? 'Optimal' : 'Good'}
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Memory Usage:</span>
              <span className="font-medium">
                ~{Math.ceil(network_stats.total_nodes * 64 / 1024)}KB
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Avg Search Time:</span>
              <span className="font-medium">
                &lt; {Math.ceil(Math.log2(network_stats.total_nodes))}ms
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Scalability:</span>
              <span className="font-medium text-green-600">Excellent</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkStats;