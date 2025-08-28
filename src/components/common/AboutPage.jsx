import React from 'react';
import { 
  Code, 
  Database, 
  GitBranch, 
  Zap, 
  Users, 
  Award,
  CheckCircle,
  TrendingUp,
  Globe,
  BarChart3
} from 'lucide-react';

export const AboutPage = () => {
  const techStack = [
    {
      category: "Frontend",
      technologies: [
        "React 19 + JavaScript",
        "D3.js Graph Visualization",
        "Tailwind CSS + Framer Motion",
        "React Query",
        "React Router"
      ]
    },
    {
      category: "Backend",
      technologies: [
        "FastAPI + Python",
        "MongoDB + Geospatial",
        "Graph Service Layer",
        "Algorithm Visualization API",
        "Async Processing"
      ]
    },
    {
      category: "Algorithms & DSA",
      technologies: [
        "Dijkstra's Algorithm",
        "Graph Theory Implementation",
        "Priority Queue Operations",
        "Multi-objective Optimization",
        "Algorithm Complexity Analysis",
        "Step-by-step Visualization"
      ]
    }
  ];

  const features = [
    {
      icon: <GitBranch className="h-6 w-6" />,
      title: "Interactive Graph Visualization",
      description: "Real-time D3.js visualization of transport network as graph nodes and edges with interactive exploration."
    },
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: "Algorithm Step-through",
      description: "Watch Dijkstra's algorithm execute step-by-step with priority queue visualization and path tracking."
    },
    {
      icon: <Database className="h-6 w-6" />,
      title: "Graph Data Analysis",
      description: "Comprehensive network statistics, complexity analysis, and performance metrics visualization."
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: "Multi-criteria Optimization",
      description: "Compare time, cost, and transfer optimization strategies with visual algorithm comparison."
    }
  ];

  const achievements = [
    {
      icon: <TrendingUp className="h-5 w-5" />,
      metric: "O((V+E)logV)",
      label: "Time complexity"
    },
    {
      icon: <Users className="h-5 w-5" />,
      metric: "67+ nodes",
      label: "Graph network size"
    },
    {
      icon: <CheckCircle className="h-5 w-5" />,
      metric: "Real-time",
      label: "Algorithm visualization"
    },
    {
      icon: <Globe className="h-5 w-5" />,
      metric: "Interactive",
      label: "Graph exploration"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              About SmartRoute
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Interactive graph algorithm visualization showcasing DSA expertise
              and modern web development.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {achievements.map((achievement, index) => (
                <div key={index} className="bg-blue-500 bg-opacity-50 rounded-lg p-4 text-center min-w-[120px]">
                  <div className="flex items-center justify-center mb-2">
                    {achievement.icon}
                  </div>
                  <div className="font-bold text-lg">{achievement.metric}</div>
                  <div className="text-sm text-blue-100">{achievement.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Key Features</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Demonstrating graph algorithms, data structures, and visualization expertise
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-4 text-blue-600">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Technical Details */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Technical Implementation</h2>
            {/* <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Showcasing expertise in algorithms, system design, and modern development practices
            </p> */}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {techStack.map((stack, index) => (
              <div key={index} className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <Code className="h-5 w-5 mr-2 text-blue-600" />
                  {stack.category}
                </h3>
                <ul className="space-y-2">
                  {stack.technologies.map((tech, techIndex) => (
                    <li key={techIndex} className="flex items-center text-gray-700">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Problem Statement */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">The Technical Challenge</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  This project demonstrates advanced computer science concepts by solving the 
                  shortest path problem in a weighted, directed graph representing public transportation networks.
                </p>
                <p>
                  Key technical implementations include:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Modified Dijkstra's algorithm with state tracking</li>
                  <li>Priority queue operations visualization</li>
                  <li>Graph data structure implementation</li>
                  <li>Multi-objective optimization (time, cost, transfers)</li>
                  <li>Real-time algorithm execution visualization</li>
                  <li>Interactive D3.js graph manipulation</li>
                </ul>
              </div>
            </div>
{/*             
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Big Tech Skills Demonstrated</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Award className="h-5 w-5 text-blue-600 mt-0.5" />
                  <span className="text-gray-700">
                    <strong>Data Structures & Algorithms:</strong> Advanced graph algorithms with complexity analysis
                  </span>
                </div>
                <div className="flex items-start space-x-3">
                  <Award className="h-5 w-5 text-blue-600 mt-0.5" />
                  <span className="text-gray-700">
                    <strong>System Design:</strong> Scalable API architecture with visualization layer
                  </span>
                </div>
                <div className="flex items-start space-x-3">
                  <Award className="h-5 w-5 text-blue-600 mt-0.5" />
                  <span className="text-gray-700">
                    <strong>Frontend Engineering:</strong> Interactive visualizations with modern React patterns
                  </span>
                </div>
                <div className="flex items-start space-x-3">
                  <Award className="h-5 w-5 text-blue-600 mt-0.5" />
                  <span className="text-gray-700">
                    <strong>Problem Solving:</strong> Complex optimization with multiple constraints
                  </span>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      {/* Algorithm Details */}
      <div className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Algorithm Implementation</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Deep dive into the modified Dijkstra's algorithm with transfer state management
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-3 text-blue-400">Graph Representation</h3>
              <ul className="text-gray-300 space-y-2 text-sm">
                <li>• Nodes: Transit stops with coordinates</li>
                <li>• Edges: Route connections with weights</li>
                <li>• Multi-modal: Bus, metro, walking</li>
                <li>• State: Transfer tracking & penalties</li>
              </ul>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-3 text-green-400">Algorithm Features</h3>
              <ul className="text-gray-300 space-y-2 text-sm">
                <li>• Priority queue with heapq</li>
                <li>• Visited set optimization</li>
                <li>• Path reconstruction</li>
                <li>• Multi-criteria optimization</li>
              </ul>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-3 text-purple-400">Visualization</h3>
              <ul className="text-gray-300 space-y-2 text-sm">
                <li>• Step-by-step execution</li>
                <li>• Priority queue state</li>
                <li>• Visited nodes tracking</li>
                <li>• Path highlighting</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Explore the Algorithm</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Experience interactive graph algorithm visualization and see how Dijkstra's algorithm 
            solves complex transportation optimization problems.
          </p>
          <a
            href="/"
            className="inline-flex items-center px-8 py-3 bg-white text-blue-600 hover:bg-gray-100 font-medium rounded-lg transition-colors duration-200"
          >
            <GitBranch className="h-5 w-5 mr-2" />
            Start Graph Exploration
          </a>
        </div>
      </div>
    </div>
  );
};