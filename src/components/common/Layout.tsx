import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navigation, MapPin, Info, Github, Linkedin } from 'lucide-react';
import { useHealthCheck } from '../../hooks/useRouteSearch';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const { data: healthData, isError: healthError } = useHealthCheck();

  const isActivePath = (path: string) => {
    if (path === '/') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Title */}
            <Link to="/" className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-primary-600 rounded-lg">
                <Navigation className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">SmartRoute</h1>
                <p className="text-xs text-gray-500">Intelligent Transit Planning</p>
              </div>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex space-x-8">
              <Link
                to="/"
                className={`inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 transition-colors ${
                  isActivePath('/')
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <MapPin className="h-4 w-4 mr-2" />
                Route Planner
              </Link>
              <Link
                to="/about"
                className={`inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 transition-colors ${
                  isActivePath('/about')
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Info className="h-4 w-4 mr-2" />
                About
              </Link>
            </nav>

            {/* Status indicator */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    healthError ? 'bg-red-500' : 'bg-green-500'
                  }`}
                />
                <span className="text-xs text-gray-500">
                  {healthError ? 'Offline' : 'Online'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile navigation */}
        <div className="md:hidden">
          <div className="pt-2 pb-3 space-y-1 bg-gray-50">
            <Link
              to="/"
              className={`block pl-3 pr-4 py-2 text-base font-medium ${
                isActivePath('/')
                  ? 'text-primary-700 bg-primary-50 border-l-4 border-primary-500'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              Route Planner
            </Link>
            <Link
              to="/about"
              className={`block pl-3 pr-4 py-2 text-base font-medium ${
                isActivePath('/about')
                  ? 'text-primary-700 bg-primary-50 border-l-4 border-primary-500'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              About
            </Link>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Project Info */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4">SmartRoute</h3>
              <p className="text-sm text-gray-600 mb-4">
                An intelligent public transport route optimizer built with modern web technologies.
                Demonstrates advanced algorithms, system design, and full-stack development skills.
              </p>
              <div className="flex space-x-4">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-gray-500"
                >
                  <Github className="h-5 w-5" />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-gray-500"
                >
                  <Linkedin className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* Features */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Features</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Multi-modal route optimization</li>
                <li>• Real-time transit calculations</li>
                <li>• Environmental impact tracking</li>
                <li>• Interactive map visualization</li>
                <li>• Mobile-responsive design</li>
              </ul>
            </div>

            {/* Technical Stack */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Tech Stack</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• React 18 + TypeScript</li>
                <li>• FastAPI + Python</li>
                <li>• MongoDB + Geospatial indexing</li>
                <li>• Leaflet Maps</li>
                <li>• Tailwind CSS</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-sm text-gray-500">
                © 2024 SmartRoute. Built for demonstrating technical expertise in big tech applications.
              </p>
              <div className="mt-4 md:mt-0 flex items-center space-x-4">
                <span className="text-xs text-gray-400">
                  API Status: {healthError ? '🔴 Offline' : '🟢 Online'}
                </span>
                {healthData && (
                  <span className="text-xs text-gray-400">
                    Service: {healthData.service}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};